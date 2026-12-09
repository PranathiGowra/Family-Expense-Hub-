
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

const userRoutes = require("./routes/userRoutes");
const familyRoutes = require("./routes/familyRoutes");
const familyInvitationRoutes = require("./routes/familyInvitationRoutes");
const pinRecoveryRoutes = require("./routes/pinRecoveryRoutes");

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

// Allow requests from the configured frontend.
const allowedOrigin =
  process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    optionsSuccessStatus: 204,
  })
);

// Limit incoming JSON payload size.
app.use(express.json({ limit: "10kb" }));

// ==========================================
// API ROUTES
// ==========================================

app.use("/api/users", userRoutes);
app.use("/api/families", familyRoutes);
app.use("/api/family-invitations", familyInvitationRoutes);
app.use("/api/pin-recovery", pinRecoveryRoutes);

// ==========================================
// API HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    status: "OK",
    message: "Family Expense Hub API is running",
  });
});

// ==========================================
// DATABASE HEALTH CHECK
// ==========================================

app.get("/api/db-health", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT 1 AS result"
    );

    const [databaseRows] = await pool.query(
      "SELECT DATABASE() AS databaseName"
    );

    const connectedDatabase = databaseRows[0].databaseName;

    if (
      Number(rows[0].result) !== 1 ||
      connectedDatabase !== process.env.DB_NAME
    ) {
      console.error("Database health check failed");

      return res.status(503).json({
        status: "ERROR",
        error: "Database health check failed",
      });
    }

    return res.status(200).json({
      status: "OK",
      connection: "successful",
    });
  } catch (error) {
    console.error(
      "Database health check failed:",
      error.code || "UNKNOWN"
    );

    return res.status(503).json({
      status: "ERROR",
      error: "Database connection unavailable",
    });
  }
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  if (err.type === "entity.too.large") {
    return res.status(413).json({
      error: "Request payload is too large",
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      error: "Invalid JSON request body",
    });
  }

  console.error("Application error:", err.message);

  return res.status(500).json({
    error: "Internal server error",
  });
});

module.exports = app;
