
const express = require("express");
const router = express.Router();

const invitationController = require("../controllers/familyInvitationController");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");

// Admin-only invitation creation.
router.post(
  "/create",
  authenticateToken,
  authorizeRole("ADMIN"),
  invitationController.createInvitation
);

router.post(
  "/accept",
  invitationController.acceptInvitation
);

module.exports = router;
