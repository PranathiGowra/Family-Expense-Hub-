
const pool = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MINUTES = 15;
const BCRYPT_ROUNDS = 12;

// ==========================================
// USER REGISTRATION
// ==========================================

const registerUser = async (userData) => {
  if (
    !userData ||
    typeof userData !== "object" ||
    Array.isArray(userData)
  ) {
    throw new Error("All fields are required");
  }

  const { username, full_name, pin } = userData;

  if (
    typeof username !== "string" ||
    typeof full_name !== "string" ||
    typeof pin !== "string" ||
    !username.trim() ||
    !full_name.trim() ||
    !pin
  ) {
    throw new Error("All fields are required");
  }

  const normalizedUsername = username.trim().toLowerCase();

  if (!/^[a-z0-9_]{3,50}$/.test(normalizedUsername)) {
    throw new Error(
      "Username must be 3-50 characters and contain only letters, numbers, and underscores"
    );
  }

  const normalizedFullName = full_name.trim();

  if (
    normalizedFullName.length < 2 ||
    normalizedFullName.length > 100
  ) {
    throw new Error("Full name must contain 2-100 characters");
  }

  if (!/^\d{6}$/.test(pin)) {
    throw new Error("PIN must contain exactly 6 digits");
  }

  const [existingUsers] = await pool.execute(
    "SELECT user_id FROM users WHERE username = ?",
    [normalizedUsername]
  );

  if (existingUsers.length > 0) {
    throw new Error("Username already exists");
  }

  const pinHash = await bcrypt.hash(pin, BCRYPT_ROUNDS);

  try {
    const [result] = await pool.execute(
      `INSERT INTO users
        (username, full_name, pin_hash, must_change_pin)
       VALUES (?, ?, ?, FALSE)`,
      [normalizedUsername, normalizedFullName, pinHash]
    );

    return {
      user_id: result.insertId,
      username: normalizedUsername,
      full_name: normalizedFullName,
      account_status: "PENDING",
    };
  } catch (error) {
    // Handles simultaneous registration attempts for the same username.
    if (error.code === "ER_DUP_ENTRY") {
      throw new Error("Username already exists");
    }

    throw error;
  }
};

// ==========================================
// USER LOGIN
// ==========================================

const loginUser = async (credentials) => {
  if (
    !credentials ||
    typeof credentials !== "object" ||
    Array.isArray(credentials)
  ) {
    throw new Error("Username and PIN are required");
  }

  const { username, pin } = credentials;

  if (
    typeof username !== "string" ||
    typeof pin !== "string" ||
    !username.trim() ||
    !pin
  ) {
    throw new Error("Username and PIN are required");
  }

  const normalizedUsername = username.trim().toLowerCase();

  if (
    !/^[a-z0-9_]{3,50}$/.test(normalizedUsername) ||
    !/^\d{6}$/.test(pin)
  ) {
    throw new Error("Invalid username or PIN");
  }

  const [users] = await pool.execute(
    `SELECT
       user_id,
       username,
       full_name,
       pin_hash,
       account_status,
       must_change_pin,
       token_version,
       failed_login_attempts,
       locked_until
     FROM users
     WHERE username = ?`,
    [normalizedUsername]
  );

  if (users.length === 0) {
    throw new Error("Invalid username or PIN");
  }

  const user = users[0];

  if (user.account_status === "SUSPENDED") {
    throw new Error("Account is suspended");
  }

  // Check whether the account is currently locked.
  if (user.locked_until) {
    const [lockStatus] = await pool.execute(
      `SELECT
         locked_until > CURRENT_TIMESTAMP AS is_locked,
         TIMESTAMPDIFF(
           SECOND,
           CURRENT_TIMESTAMP,
           locked_until
         ) AS remaining_seconds
       FROM users
       WHERE user_id = ?`,
      [user.user_id]
    );

    if (Number(lockStatus[0].is_locked) === 1) {
      const remainingMinutes = Math.ceil(
        Number(lockStatus[0].remaining_seconds) / 60
      );

      throw new Error(
        `Account temporarily locked. Please try again after ${remainingMinutes} minutes.`
      );
    }

    // Clear expired lockout.
    await pool.execute(
      `UPDATE users
       SET failed_login_attempts = 0,
           locked_until = NULL
       WHERE user_id = ?
         AND locked_until <= CURRENT_TIMESTAMP`,
      [user.user_id]
    );
  }

  // Verify PIN.
  const isPinValid = await bcrypt.compare(
    pin,
    user.pin_hash
  );

  if (!isPinValid) {
    // IMPORTANT:
    // Update locked_until BEFORE incrementing failed_login_attempts.
    // This ensures the threshold uses the previous attempt count.
    await pool.execute(
      `UPDATE users
       SET
         locked_until = CASE
           WHEN failed_login_attempts + 1 >= ?
           THEN DATE_ADD(
             CURRENT_TIMESTAMP,
             INTERVAL ${LOCK_DURATION_MINUTES} MINUTE
           )
           ELSE NULL
         END,
         failed_login_attempts = failed_login_attempts + 1
       WHERE user_id = ?
         AND (
           locked_until IS NULL
           OR locked_until <= CURRENT_TIMESTAMP
         )`,
      [MAX_LOGIN_ATTEMPTS, user.user_id]
    );

    throw new Error("Invalid username or PIN");
  }

  // Only ACTIVE and PENDING accounts can log in.
  if (
    user.account_status !== "ACTIVE" &&
    user.account_status !== "PENDING"
  ) {
    throw new Error("Account is not available");
  }

  // Reset failed attempts after successful login.
  await pool.execute(
    `UPDATE users
     SET failed_login_attempts = 0,
         locked_until = NULL,
         last_login_at = CURRENT_TIMESTAMP
     WHERE user_id = ?`,
    [user.user_id]
  );

  const tokenType =
    user.account_status === "PENDING"
      ? "ONBOARDING"
      : "ACCESS";

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT configuration is missing");
  }

  const token = jwt.sign(
    {
      user_id: user.user_id,
      username: user.username,
      token_type: tokenType,
      token_version: Number(user.token_version),
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );

  return {
    message: "Login successful",
    token,
    token_type: tokenType,
    user: {
      user_id: user.user_id,
      username: user.username,
      full_name: user.full_name,
      account_status: user.account_status,
      must_change_pin: Boolean(user.must_change_pin),
    },
  };
};

// ==========================================
// CHANGE PIN
// ==========================================

const changePin = async (userId, currentPin, newPin) => {
  if (
    typeof currentPin !== "string" ||
    typeof newPin !== "string" ||
    !currentPin ||
    !newPin
  ) {
    throw new Error("Current PIN and new PIN are required");
  }

  if (
    !/^\d{6}$/.test(currentPin) ||
    !/^\d{6}$/.test(newPin)
  ) {
    throw new Error("PIN must contain exactly 6 digits");
  }

  if (currentPin === newPin) {
    throw new Error("New PIN must be different from current PIN");
  }

  const [users] = await pool.execute(
    `SELECT pin_hash
     FROM users
     WHERE user_id = ?
       AND account_status = 'ACTIVE'`,
    [userId]
  );

  if (users.length === 0) {
    throw new Error("Active user account not found");
  }

  const oldPinHash = users[0].pin_hash;

  const isCurrentPinValid = await bcrypt.compare(
    currentPin,
    oldPinHash
  );

  if (!isCurrentPinValid) {
    throw new Error("Current PIN is incorrect");
  }

  const newPinHash = await bcrypt.hash(
    newPin,
    BCRYPT_ROUNDS
  );

  // Compare-and-update prevents two concurrent PIN changes
  // from both succeeding using the same old PIN.
  const [result] = await pool.execute(
    `UPDATE users
     SET pin_hash = ?,
         pin_changed_at = CURRENT_TIMESTAMP,
         must_change_pin = FALSE,
         token_version = token_version + 1
     WHERE user_id = ?
       AND pin_hash = ?
       AND account_status = 'ACTIVE'`,
    [newPinHash, userId, oldPinHash]
  );

  if (result.affectedRows === 0) {
    throw new Error("Current PIN is incorrect");
  }

  return {
    message: "PIN changed successfully. Please log in again.",
  };
};

// ==========================================
// EXPORT SERVICES
// ==========================================

module.exports = {
  registerUser,
  loginUser,
  changePin,
};
