
const userService = require("../services/userService");

// Validate request body
const isValidRequestBody = (body) => {
  return (
    body !== null &&
    typeof body === "object" &&
    !Array.isArray(body)
  );
};

// Register User
const registerUser = async (req, res) => {
  try {
    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        error: "Invalid request body",
      });
    }

    const user = await userService.registerUser(req.body);

    return res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Username already exists",
      });
    }

    const validationErrors = [
      "All fields are required",
      "Username must be 3-50 characters and contain only letters, numbers, and underscores",
      "Full name must contain 2-100 characters",
      "PIN must contain exactly 6 digits",
      "Username already exists",
    ];

    if (validationErrors.includes(error.message)) {
      return res.status(400).json({
        error: error.message,
      });
    }

    console.error("Registration error:", error.message);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    if (!isValidRequestBody(req.body)) {
      return res.status(400).json({
        error: "Invalid request body",
      });
    }

    const result = await userService.loginUser(req.body);

    return res.status(200).json(result);
  } catch (error) {
    if (error.message === "Invalid username or PIN") {
      return res.status(401).json({
        error: "Invalid username or PIN",
      });
    }

    if (
      typeof error.message === "string" &&
      error.message.startsWith("Account temporarily locked")
    ) {
      return res.status(429).json({
        error: error.message,
      });
    }

    if (error.message === "Account is suspended") {
      return res.status(403).json({
        error: "Account is suspended",
      });
    }

    if (error.message === "Username and PIN are required") {
      return res.status(400).json({
        error: error.message,
      });
    }

    console.error("Login error:", error.message);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
};
