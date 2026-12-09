
const userService = require("../services/userService");

// ==========================================
// CHANGE PIN CONTROLLER
// ==========================================

const changePin = async (req, res) => {
  try {
    // Get authenticated user ID
    const userId = req.user.user_id;

    // Get current and new PIN from request body
    const { current_pin, new_pin } = req.body;

    // Call service
    const result = await userService.changePin(
      userId,
      current_pin,
      new_pin
    );

    return res.status(200).json(result);

  } catch (error) {
    console.error("Change PIN error:", error.message);

    const clientErrors = [
      "Current PIN and new PIN are required",
      "PIN must contain exactly 6 digits",
      "New PIN must be different from current PIN",
      "Active user account not found",
      "Current PIN is incorrect",
      "PIN update failed",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        error: error.message,
      });
    }

    return res.status(500).json({
      error: "Unable to change PIN",
    });
  }
};

// ==========================================
// EXPORT CONTROLLER
// ==========================================

module.exports = {
  changePin,
};
