require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "Family Expense Hub API is running" });
});

app.get("/api/db-health", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS result");
    const [databaseRows] = await pool.query(
      "SELECT DATABASE() AS databaseName",
    );
    const testQuery = rows[0];
    const databaseName = databaseRows[0].databaseName;

    if (
      testQuery.result !== 1 ||
      databaseName !== "family_expense_hub"
    ) {
      console.error("Database health check failed: unexpected database response");
      return res.status(503).json({ error: "Database health check failed" });
    }

    return res.json({
      connection: "successful",
      database: "family_expense_hub",
      testQuery: "successful",
    });
  } catch (error) {
    console.error("Database health check failed:", error.code || "UNKNOWN");
    return res.status(503).json({ error: "Database health check failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Family Expense Hub API is running on port ${PORT}`);
});