
const sessionService = require("../services/sessionService");

const logoutUser = async (req, res) => {
  try {
    // Get the authenticated user from JWT middleware.
    const userId = req.user.user_id;

    const result = await sessionService.logoutUser(userId);

    return res.status(200).json(result);
  } catch (error) {
    console.error("Logout error:", error.message);

    if (error.message === "User account not found or inactive") {
      return res.status(404).json({
        error: error.message,
      });
    }

    return res.status(500).json({
      error: "Logout failed",
    });
  }
};

module.exports = { logoutUser };
