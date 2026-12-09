
const pinRecoveryService = require("../services/pinRecoveryService");

// ==========================================
// ADMIN: GENERATE RESET TOKEN
// ==========================================

const generateResetToken = async (req, res) => {
  try {
    const adminId = req.user.user_id;
    const { member_id } = req.body;

    const result = await pinRecoveryService.generatePinResetToken(
      adminId,
      member_id
    );

    return res.status(201).json(result);

  } catch (error) {
    console.error("PIN reset token error:", error.message);

    const clientErrors = [
      "Admin ID and member ID are required",
      "Only family Admin can reset member PINs",
      "Active family member not found",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(500).json({
      error: "Unable to generate PIN reset token",
    });
  }
};

// ==========================================
// MEMBER: RESET PIN
// ==========================================

const resetPin = async (req, res) => {
  try {
    const { reset_token, new_pin } = req.body;

    const result = await pinRecoveryService.resetPin(
      reset_token,
      new_pin
    );

    return res.status(200).json(result);

  } catch (error) {
    console.error("PIN recovery error:", error.message);

    const clientErrors = [
      "Reset token and new PIN are required",
      "PIN must contain exactly 6 digits",
      "Invalid or expired reset token",
      "Invalid, expired, or already used reset token",
      "Unable to reset PIN for this account",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(500).json({
      error: "Unable to reset PIN",
    });
  }
};

module.exports = {
  generateResetToken,
  resetPin,
};
