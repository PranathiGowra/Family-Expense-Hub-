
const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Login Lockout API Tests", () => {
  jest.setTimeout(30000);

  const testUser = {
    username: `locktest${Date.now()}`,
    full_name: "Lockout Test User",
    pin: "482916",
  };

  let userId;

  beforeAll(async () => {
    const response = await request(app)
      .post("/api/users/register")
      .send(testUser);

    expect(response.statusCode).toBe(201);

    userId = response.body.user.user_id;
  }, 30000);

  afterAll(async () => {
    try {
      if (userId) {
        await pool.execute(
          "DELETE FROM users WHERE user_id = ?",
          [userId]
        );
      }
    } finally {
      await pool.end();
    }
  }, 30000);

  test("Should lock account after five incorrect PIN attempts", async () => {
    for (let attempt = 1; attempt <= 5; attempt++) {
      const response = await request(app)
        .post("/api/users/login")
        .send({
          username: testUser.username,
          pin: "000000",
        });

      expect(response.statusCode).toBe(401);
      expect(response.body.error).toBe(
        "Invalid username or PIN"
      );
    }

    // Verify database lock status
    const [users] = await pool.execute(
      `SELECT failed_login_attempts, locked_until
       FROM users
       WHERE user_id = ?`,
      [userId]
    );

    expect(Number(users[0].failed_login_attempts)).toBe(5);
    expect(users[0].locked_until).not.toBeNull();
  });

  test("Should reject correct PIN while account is locked", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: testUser.pin,
      });

    expect(response.statusCode).toBe(429);
    expect(response.body.error).toContain(
      "Account temporarily locked"
    );
  });

  test("Should keep account locked on another login attempt", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: "000000",
      });

    expect(response.statusCode).toBe(429);
  });
});
