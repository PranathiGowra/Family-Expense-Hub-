
const pool = require("../config/db");

const authorizeRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      // 1. Verify authentication middleware has run.
      if (!req.user || !req.user.user_id) {
        return res.status(401).json({
          error: "Authentication required",
        });
      }

      // 2. Validate allowed roles.
      if (
        allowedRoles.length === 0 ||
        !allowedRoles.every((role) =>
          ["ADMIN", "MEMBER"].includes(role)
        )
      ) {
        return res.status(500).json({
          error: "Invalid authorization configuration",
        });
      }

      const userId = req.user.user_id;

      // 3. Fetch current family membership and role.
      const [memberships] = await pool.execute(
        `SELECT role, family_id
         FROM family_members
         WHERE user_id = ?`,
        [userId]
      );

      // 4. Verify family membership.
      if (memberships.length === 0) {
        return res.status(403).json({
          error: "You do not belong to a family",
        });
      }

      const membership = memberships[0];

      // 5. Verify the user's current role.
      if (!allowedRoles.includes(membership.role)) {
        return res.status(403).json({
          error: "You do not have permission to perform this action",
        });
      }

      // 6. Attach trusted database information.
      req.user.family_id = membership.family_id;
      req.user.role = membership.role;

      return next();
    } catch (error) {
      console.error(
        "Role authorization error:",
        error.code || "UNKNOWN"
      );

      return res.status(500).json({
        error: "Failed to verify user permissions",
      });
    }
  };
};

module.exports = authorizeRole;
