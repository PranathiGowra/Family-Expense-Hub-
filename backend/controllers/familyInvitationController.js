
const familyInvitationService = require("../services/familyInvitationService");

// Admin creates an invitation.
const createInvitation = async (req, res) => {
  try {
    const adminId = req.user.user_id;
    const { invited_username } = req.body;

    const result = await familyInvitationService.createInvitation(
      adminId,
      invited_username
    );

    return res.status(201).json(result);
  } catch (error) {
    console.error("Invitation creation error:", error.message);

    const clientErrors = [
      "Invited username is required",
      "Invalid username format",
      "Only family Admins can invite members",
      "Username is already registered",
      "An active invitation already exists",
      "Family not found",
      "Family member limit of 4 reached",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        error: error.message,
      });
    }

    return res.status(500).json({
      error: "Failed to create invitation",
    });
  }
};

// Invited member accepts an invitation.
const acceptInvitation = async (req, res) => {
  try {
    const { invitation_token, username, full_name, pin } = req.body;

    const result = await familyInvitationService.acceptInvitation(
      invitation_token,
      {
        username,
        full_name,
        pin,
      }
    );

    return res.status(201).json(result);
  } catch (error) {
    console.error("Invitation acceptance error:", error.message);

    const clientErrors = [
      "All fields are required",
      "Invalid username format",
      "Full name must contain 2-100 characters",
      "PIN must contain exactly 6 digits",
      "Invitation is invalid, expired, or already used",
      "Username does not match the invitation",
      "Username is already registered",
      "Family not found",
      "Family member limit of 4 reached",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        error: error.message,
      });
    }

    return res.status(500).json({
      error: "Failed to accept invitation",
    });
  }
};

module.exports = {
  createInvitation,
  acceptInvitation,
};
