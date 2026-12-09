
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const authenticateOnboardingToken = async (req, res, next) => {
  try {
    // 1. Check Authorization header.
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Onboarding token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        error: "Onboarding token is required",
      });
    }

    // 2. Verify JWT signature and expiry.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Validate required token claims.
    if (
      !decoded ||
      typeof decoded !== "object" ||
      !decoded.user_id ||
      !decoded.username ||
      !Number.isInteger(Number(decoded.token_version))
    ) {
      return res.status(401).json({
        error: "Invalid onboarding token payload",
      });
    }

    // 4. Allow only ONBOARDING tokens.
    if (decoded.token_type !== "ONBOARDING") {
      return res.status(403).json({
        error: "Onboarding token required",
      });
    }

    // 5. Verify current account status and token version.
    const [users] = await pool.execute(
      `SELECT token_version, account_status
       FROM users
       WHERE user_id = ?`,
      [decoded.user_id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        error: "User account not found",
      });
    }

    const user = users[0];

    // 6. Reject invalid sessions and non-pending accounts.
    if (
      Number(user.token_version) !== Number(decoded.token_version) ||
      user.account_status !== "PENDING"
    ) {
      return res.status(401).json({
        error: "Onboarding session is invalid. Please log in again.",
      });
    }

    // 7. Attach authenticated user information.
    req.user = {
      user_id: decoded.user_id,
      username: decoded.username,
    };

    return next();

  } catch (error) {
    // 8. Handle JWT errors separately from database errors.
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        error: "Invalid or expired onboarding token",
      });
    }

    console.error(
      "Onboarding authentication middleware error:",
      error.message
    );

    return res.status(500).json({
      error: "Internal server error during onboarding authentication",
    });
  }
};

module.exports = authenticateOnboardingToken;
