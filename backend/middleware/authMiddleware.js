
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const authenticateToken = async (req, res, next) => {
  try {
    // 1. Check Authorization header.
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Access token is required",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        error: "Access token is required",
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
        error: "Invalid token payload",
      });
    }

    // 4. Allow only ACCESS tokens.
    if (decoded.token_type !== "ACCESS") {
      return res.status(403).json({
        error: "Complete family setup before accessing this resource",
      });
    }

    // 5. Check the latest account status and token version.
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

    // 6. Reject revoked sessions and inactive accounts.
    if (
      Number(user.token_version) !== Number(decoded.token_version) ||
      user.account_status !== "ACTIVE"
    ) {
      return res.status(401).json({
        error: "Session is invalid. Please log in again.",
      });
    }

    // 7. Attach authenticated user information.
    req.user = {
      user_id: decoded.user_id,
      username: decoded.username,
    };

    return next();
  } catch (error) {
    // 8. Handle JWT errors separately from server/database errors.
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        error: "Invalid or expired token",
      });
    }

    console.error("Authentication middleware error:", error.message);

    return res.status(500).json({
      error: "Internal server error during authentication",
    });
  }
};

module.exports = authenticateToken;
