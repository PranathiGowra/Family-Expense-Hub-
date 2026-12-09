
const pool = require("../config/db");
const crypto = require("crypto");
const bcrypt = require("bcrypt");

const MAX_FAMILY_MEMBERS = 4;
const BCRYPT_ROUNDS = 12;

// ==========================================
// INVITATION TOKEN HELPERS
// ==========================================

const generateInvitationToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashInvitationToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// ==========================================
// CREATE FAMILY INVITATION
// ==========================================

const createInvitation = async (adminId, invitedUsername) => {
  if (!invitedUsername || typeof invitedUsername !== "string") {
    throw new Error("Invited username is required");
  }

  const username = invitedUsername.trim().toLowerCase();

  if (!/^[a-z0-9_]{3,50}$/.test(username)) {
    throw new Error("Invalid username format");
  }

  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // 1. Verify Admin.
    const [admins] = await connection.execute(
      `SELECT family_id
       FROM family_members
       WHERE user_id = ? AND role = 'ADMIN'
       FOR UPDATE`,
      [adminId]
    );

    if (admins.length === 0) {
      throw new Error("Only family Admins can invite members");
    }

    const familyId = admins[0].family_id;

    // 2. Lock family row to serialize capacity changes.
    const [families] = await connection.execute(
      `SELECT family_id
       FROM families
       WHERE family_id = ?
       FOR UPDATE`,
      [familyId]
    );

    if (families.length === 0) {
      throw new Error("Family not found");
    }

    // 3. Count existing members and pending invitations.
    const [capacityCounts] = await connection.execute(
      `SELECT
         (
           SELECT COUNT(*)
           FROM family_members
           WHERE family_id = ?
         ) +
         (
           SELECT COUNT(*)
           FROM family_invitations
           WHERE family_id = ?
             AND accepted_at IS NULL
             AND expires_at > CURRENT_TIMESTAMP
         ) AS reservedMembers`,
      [familyId, familyId]
    );

    const reservedMembers = Number(
      capacityCounts[0].reservedMembers
    );

    if (reservedMembers >= MAX_FAMILY_MEMBERS) {
      throw new Error("Family member limit of 4 reached");
    }

    // 4. Check whether username is already registered.
    const [existingUsers] = await connection.execute(
      `SELECT user_id
       FROM users
       WHERE username = ?`,
      [username]
    );

    if (existingUsers.length > 0) {
      throw new Error("Username is already registered");
    }

    // 5. Prevent duplicate active invitations in this family.
    const [existingInvitations] = await connection.execute(
      `SELECT invitation_id
       FROM family_invitations
       WHERE invited_username = ?
         AND family_id = ?
         AND accepted_at IS NULL
         AND expires_at > CURRENT_TIMESTAMP`,
      [username, familyId]
    );

    if (existingInvitations.length > 0) {
      throw new Error("An active invitation already exists");
    }

    // 6. Generate secure invitation token.
    const invitationToken = generateInvitationToken();
    const tokenHash = hashInvitationToken(invitationToken);

    // 7. Store only the token hash.
    await connection.execute(
      `INSERT INTO family_invitations
       (family_id, invited_by, token_hash, invited_username, expires_at)
       VALUES (?, ?, ?, ?, DATE_ADD(CURRENT_TIMESTAMP, INTERVAL 24 HOUR))`,
      [familyId, adminId, tokenHash, username]
    );

    await connection.commit();
    transactionStarted = false;

    return {
      message: "Invitation created successfully",
      invited_username: username,
      expires_in: "24 hours",
      invitation_token: invitationToken,
    };

  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;

  } finally {
    connection.release();
  }
};

// ==========================================
// ACCEPT FAMILY INVITATION
// ==========================================

const acceptInvitation = async (invitationToken, userData) => {
  // 1. Validate request data.
  if (
    !userData ||
    typeof userData !== "object" ||
    Array.isArray(userData)
  ) {
    throw new Error("All fields are required");
  }

  const { username, full_name, pin } = userData;

  if (
    typeof invitationToken !== "string" ||
    typeof username !== "string" ||
    typeof full_name !== "string" ||
    typeof pin !== "string"
  ) {
    throw new Error("All fields are required");
  }

  if (
    !/^[a-f0-9]{64}$/i.test(invitationToken)
  ) {
    throw new Error(
      "Invitation is invalid, expired, or already used"
    );
  }

  const normalizedUsername = username.trim().toLowerCase();
  const normalizedFullName = full_name.trim();

  if (!/^[a-z0-9_]{3,50}$/.test(normalizedUsername)) {
    throw new Error("Invalid username format");
  }

  if (
    normalizedFullName.length < 2 ||
    normalizedFullName.length > 100
  ) {
    throw new Error("Full name must contain 2-100 characters");
  }

  if (!/^\d{6}$/.test(pin)) {
    throw new Error("PIN must contain exactly 6 digits");
  }

  const tokenHash = hashInvitationToken(invitationToken);

  // 2. Preliminary invitation verification.
  // This avoids expensive PIN hashing for invalid invitations.
  const [preliminaryInvitations] = await pool.execute(
    `SELECT invitation_id, invited_username
     FROM family_invitations
     WHERE token_hash = ?
       AND accepted_at IS NULL
       AND expires_at > CURRENT_TIMESTAMP`,
    [tokenHash]
  );

  if (preliminaryInvitations.length === 0) {
    throw new Error(
      "Invitation is invalid, expired, or already used"
    );
  }

  if (
    preliminaryInvitations[0].invited_username !== normalizedUsername
  ) {
    throw new Error("Username does not match the invitation");
  }

  // 3. Hash PIN after preliminary validation.
  const pinHash = await bcrypt.hash(pin, BCRYPT_ROUNDS);

  const connection = await pool.getConnection();
  let transactionStarted = false;

  try {
    await connection.beginTransaction();
    transactionStarted = true;

    // 4. Lock and revalidate invitation.
    const [invitations] = await connection.execute(
      `SELECT invitation_id, family_id, invited_username
       FROM family_invitations
       WHERE token_hash = ?
         AND accepted_at IS NULL
         AND expires_at > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [tokenHash]
    );

    if (invitations.length === 0) {
      throw new Error(
        "Invitation is invalid, expired, or already used"
      );
    }

    const invitation = invitations[0];

    if (invitation.invited_username !== normalizedUsername) {
      throw new Error("Username does not match the invitation");
    }

    // 5. Lock family row to serialize capacity checks.
    const [families] = await connection.execute(
      `SELECT family_id
       FROM families
       WHERE family_id = ?
       FOR UPDATE`,
      [invitation.family_id]
    );

    if (families.length === 0) {
      throw new Error("Family not found");
    }

    // 6. Check current family membership.
    const [memberCounts] = await connection.execute(
      `SELECT COUNT(*) AS totalMembers
       FROM family_members
       WHERE family_id = ?`,
      [invitation.family_id]
    );

    const totalMembers = Number(memberCounts[0].totalMembers);

    if (totalMembers >= MAX_FAMILY_MEMBERS) {
      throw new Error("Family member limit of 4 reached");
    }

    // 7. Check whether username is already registered.
    const [existingUsers] = await connection.execute(
      `SELECT user_id
       FROM users
       WHERE username = ?`,
      [normalizedUsername]
    );

    if (existingUsers.length > 0) {
      throw new Error("Username is already registered");
    }

    // 8. Create active member account.
    let userResult;

    try {
      [userResult] = await connection.execute(
        `INSERT INTO users
         (username, full_name, pin_hash, account_status, must_change_pin)
         VALUES (?, ?, ?, 'ACTIVE', FALSE)`,
        [normalizedUsername, normalizedFullName, pinHash]
      );
    } catch (error) {
      // Database UNIQUE constraint is the final protection
      // against concurrent duplicate username registrations.
      if (error.code === "ER_DUP_ENTRY") {
        throw new Error("Username is already registered");
      }

      throw error;
    }

    const userId = userResult.insertId;

    // 9. Add member to family.
    await connection.execute(
      `INSERT INTO family_members
       (user_id, family_id, role)
       VALUES (?, ?, 'MEMBER')`,
      [userId, invitation.family_id]
    );

    // 10. Mark invitation as accepted.
    await connection.execute(
      `UPDATE family_invitations
       SET accepted_at = CURRENT_TIMESTAMP
       WHERE invitation_id = ?`,
      [invitation.invitation_id]
    );

    await connection.commit();
    transactionStarted = false;

    // 11. Return safe user information.
    return {
      message: "Invitation accepted successfully",
      user: {
        user_id: userId,
        username: normalizedUsername,
        full_name: normalizedFullName,
        account_status: "ACTIVE",
        role: "MEMBER",
      },
    };

  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }

    throw error;

  } finally {
    connection.release();
  }
};

// ==========================================
// EXPORT SERVICES
// ==========================================

module.exports = {
  createInvitation,
  acceptInvitation,
};
