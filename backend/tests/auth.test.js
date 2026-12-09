
const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("User Authentication API Tests", () => {
  const testUser = {
    username: "jestuser01",
    full_name: "Jest Test User",
    pin: "482916",
  };

  let registeredUserId;

  afterAll(async () => {
    if (registeredUserId) {
      await pool.execute(
        "DELETE FROM users WHERE user_id = ?",
        [registeredUserId]
      );
    }

    await pool.end();
  });

  test("Registration should create a PENDING user", async () => {
    const response = await request(app)
      .post("/api/users/register")
      .send(testUser);

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe(
      "User registered successfully"
    );

    expect(response.body.user.username).toBe(testUser.username);
    expect(response.body.user.account_status).toBe("PENDING");
    expect(response.body.user).not.toHaveProperty("pin_hash");

    registeredUserId = response.body.user.user_id;
  });

  test("Login should reject an incorrect PIN", async () => {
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
  });

  test("Login should accept the correct PIN", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: testUser.pin,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe("Login successful");
    expect(response.body.token_type).toBe("ONBOARDING");
    expect(response.body).toHaveProperty("token");
    expect(response.body.user.username).toBe(testUser.username);
    expect(response.body.user.account_status).toBe("PENDING");
  });
});
