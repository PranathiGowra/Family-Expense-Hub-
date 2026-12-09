
const pool = require("../config/db");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

// ==========================================
// GENERATE PIN RESET TOKEN (ADMIN)
// ==========================================

const generatePinResetToken = async (adminId, memberId) => {
  if (!adminId || !memberId) {
    throw new Error("Admin ID and member ID are required");
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Verify that the requester is an Admin.
    const [admins] = await connection.execute(
      `SELECT family_id
       FROM family_members
       WHERE user_id = ?
         AND role = 'ADMIN'
       FOR UPDATE`,
      [adminId]
    );

    if (admins.length === 0) {
      throw new Error("Only family Admin can reset member PINs");
    }

    const familyId = admins[0].family_id;

    // Verify that the target is another member of the same family.
    const [members] = await connection.execute(
      `SELECT u.user_id, u.username
       FROM family_members fm
       JOIN users u ON u.user_id = fm.user_id
       WHERE fm.user_id = ?
         AND fm.family_id = ?
         AND u.account_status = 'ACTIVE'
       FOR UPDATE`,
      [memberId, familyId]
    );

    if (members.length === 0) {
      throw new Error("Active family member not found");
    }

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only its SHA-256 hash.
    const tokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Invalidate previous unused reset tokens for this member.
    await connection.execute(
      `UPDATE pin_reset_tokens
       SET used_at = CURRENT_TIMESTAMP
       WHERE user_id = ?
         AND used_at IS NULL`,
      [memberId]
    );

    // Save the new reset token with a 15-minute expiry.
    await connection.execute(
      `INSERT INTO pin_reset_tokens
       (user_id, requested_by, token_hash, expires_at)
       VALUES (?, ?, ?, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 15 MINUTE))`,
      [memberId, adminId, tokenHash]
    );

    await connection.commit();

    // Show the raw token only once to the Admin.
    return {
      message: "PIN reset token generated successfully",
      username: members[0].username,
      reset_token: resetToken,
      expires_in_minutes: 15,
    };

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};

// ==========================================
// RESET PIN (MEMBER)
// ==========================================

const resetPin = async (resetToken, newPin) => {
  if (!resetToken || !newPin) {
    throw new Error("Reset token and new PIN are required");
  }

  if (!/^\d{6}$/.test(newPin)) {
    throw new Error("PIN must contain exactly 6 digits");
  }

  if (!/^[a-f0-9]{64}$/i.test(resetToken)) {
    throw new Error("Invalid or expired reset token");
  }

  const tokenHash = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const newPinHash = await bcrypt.hash(newPin, 12);

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Lock the reset token to prevent concurrent reuse.
    const [tokens] = await connection.execute(
      `SELECT reset_id, user_id
       FROM pin_reset_tokens
       WHERE token_hash = ?
         AND used_at IS NULL
         AND expires_at > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [tokenHash]
    );

    if (tokens.length === 0) {
      throw new Error("Invalid, expired, or already used reset token");
    }

    const resetRecord = tokens[0];

    // Update member PIN and invalidate existing sessions.
    const [result] = await connection.execute(
      `UPDATE users
       SET pin_hash = ?,
           pin_changed_at = CURRENT_TIMESTAMP,
           must_change_pin = FALSE,
           failed_login_attempts = 0,
           locked_until = NULL,
           token_version = token_version + 1
       WHERE user_id = ?
         AND account_status = 'ACTIVE'`,
      [newPinHash, resetRecord.user_id]
    );

    if (result.affectedRows !== 1) {
      throw new Error("Unable to reset PIN for this account");
    }

    // Mark token as used.
    await connection.execute(
      `UPDATE pin_reset_tokens
       SET used_at = CURRENT_TIMESTAMP
       WHERE reset_id = ?`,
      [resetRecord.reset_id]
    );

    await connection.commit();

    return {
      message: "PIN reset successfully. Please log in with your new PIN.",
    };

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};

module.exports = {
  generatePinResetToken,
  resetPin,
};
