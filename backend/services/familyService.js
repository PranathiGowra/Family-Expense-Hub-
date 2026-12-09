
const pool = require("../config/db");
const jwt = require("jsonwebtoken");

const createFamily = async (userId, familyName) => {
  // 1. Validate family name.
  if (!familyName || typeof familyName !== "string") {
    throw new Error("Family name is required");
  }

  const normalizedFamilyName = familyName.trim();

  if (
    normalizedFamilyName.length < 2 ||
    normalizedFamilyName.length > 100
  ) {
    throw new Error("Family name must contain 2-100 characters");
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 2. Lock and verify the user before checking membership.
    const [users] = await connection.execute(
      `SELECT
         user_id,
         username,
         account_status,
         token_version
       FROM users
       WHERE user_id = ?
       FOR UPDATE`,
      [userId]
    );

    if (
      users.length === 0 ||
      users[0].account_status !== "PENDING"
    ) {
      throw new Error("User is not eligible for family setup");
    }

    const user = users[0];

    // 3. Check whether the user already belongs to a family.
    const [memberships] = await connection.execute(
      `SELECT membership_id
       FROM family_members
       WHERE user_id = ?`,
      [userId]
    );

    if (memberships.length > 0) {
      throw new Error("User already belongs to a family");
    }

    // 4. Create family.
    const [familyResult] = await connection.execute(
      `INSERT INTO families (family_name, created_by)
       VALUES (?, ?)`,
      [normalizedFamilyName, userId]
    );

    const familyId = familyResult.insertId;

    // 5. Assign creator as ADMIN.
    await connection.execute(
      `INSERT INTO family_members (user_id, family_id, role)
       VALUES (?, ?, 'ADMIN')`,
      [userId, familyId]
    );

    // 6. Activate user account.
    await connection.execute(
      `UPDATE users
       SET account_status = 'ACTIVE'
       WHERE user_id = ?`,
      [userId]
    );

    // 7. Commit transaction.
    await connection.commit();

    // 8. Generate ACCESS token.
    const accessToken = jwt.sign(
      {
        user_id: user.user_id,
        username: user.username,
        token_type: "ACCESS",
        token_version: Number(user.token_version),
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      }
    );

    // 9. Return response.
    return {
      message: "Family created successfully",
      access_token: accessToken,
      family: {
        family_id: familyId,
        family_name: normalizedFamilyName,
        role: "ADMIN",
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = { createFamily };
