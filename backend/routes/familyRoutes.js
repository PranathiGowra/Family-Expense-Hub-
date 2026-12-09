
const express = require("express");
const router = express.Router();

const familyController = require("../controllers/familyController");
const authenticateOnboardingToken = require("../middleware/onboardingMiddleware");

// Create a family using an onboarding token.
router.post(
  "/",
  authenticateOnboardingToken,
  familyController.createFamily
);

module.exports = router;
