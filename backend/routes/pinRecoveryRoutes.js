
const express = require("express");
const router = express.Router();

const pinRecoveryController = require("../controllers/pinRecoveryController");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");

// Admin generates a reset token for a family member.
router.post(
  "/generate",
  authenticateToken,
  authorizeRole("ADMIN"),
  pinRecoveryController.generateResetToken
);

// Member resets PIN using the one-time reset token.
router.post(
  "/reset",
  pinRecoveryController.resetPin
);

module.exports = router;
