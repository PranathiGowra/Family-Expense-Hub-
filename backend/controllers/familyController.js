
const familyService = require("../services/familyService");

const createFamily = async (req, res) => {
  try {
    // Get the authenticated user's ID from the onboarding middleware.
    const userId = req.user.user_id;

    const { family_name } = req.body;

    const result = await familyService.createFamily(
      userId,
      family_name
    );

    return res.status(201).json(result);
  } catch (error) {
    console.error("Family creation error:", error.message);

    if (
      error.message === "Family name is required" ||
      error.message === "Family name must contain 2-100 characters" ||
      error.message === "User already belongs to a family" ||
      error.message === "User is not eligible for family setup"
    ) {
      return res.status(400).json({
        error: error.message,
      });
    }

    return res.status(500).json({
      error: "Failed to create family",
    });
  }
};

module.exports = { createFamily };
