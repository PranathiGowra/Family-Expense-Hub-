
const request = require("supertest");
const app = require("../app");

describe("Family Expense Hub API Health Tests", () => {
  test("GET /api/health should confirm API is running", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("OK");
    expect(response.body.message).toBe(
      "Family Expense Hub API is running"
    );
  });

  test("GET /api/db-health should confirm database connection", async () => {
    const response = await request(app).get("/api/db-health");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("OK");
    expect(response.body.connection).toBe("successful");
  });
});
