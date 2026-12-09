
const pool = require("../config/db");

const logoutUser = async (userId) => {
  // Increment token version to invalidate existing tokens.
  const [result] = await pool.execute(
    `UPDATE users
     SET token_version = token_version + 1
     WHERE user_id = ?
       AND account_status = 'ACTIVE'`,
    [userId]
  );

  if (result.affectedRows === 0) {
    throw new Error("User account not found or inactive");
  }

  return {
    message: "Logout successful",
  };
};

module.exports = { logoutUser };
