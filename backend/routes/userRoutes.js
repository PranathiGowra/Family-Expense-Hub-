
const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authenticateToken = require("../middleware/authMiddleware");

const sessionController = require("../controllers/sessionController");
const pinController = require("../controllers/pinController");

// ==========================================
// PUBLIC ROUTES
// ==========================================

// Register a new user.
router.post("/register", userController.registerUser);

// Login an existing user.
router.post("/login", userController.loginUser);

// ==========================================
// AUTHENTICATED ROUTES
// ==========================================

// Logout an authenticated user.
router.post(
  "/logout",
  authenticateToken,
  sessionController.logoutUser
);

// Change PIN for authenticated users.
router.post(
  "/change-pin",
  authenticateToken,
  pinController.changePin
);

// ==========================================
// DEVELOPMENT-ONLY ROUTE
// ==========================================

// Keep authentication testing endpoint out of production.
if (process.env.NODE_ENV !== "production") {
  router.get(
    "/protected-test",
    authenticateToken,
    (req, res) => {
      return res.status(200).json({
        message: "Authentication successful",
        user: req.user,
      });
    }
  );
}

module.exports = router;
