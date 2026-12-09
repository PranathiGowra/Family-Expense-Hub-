
const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Change PIN API Tests", () => {
  jest.setTimeout(30000);

  const testUser = {
    username: `changepintest${Date.now()}`,
    full_name: "Change PIN Test User",
    pin: "482619",
  };

  const newPin = "739251";

  let userId;
  let familyId;
  let onboardingToken;
  let accessToken;

  beforeAll(async () => {
    // Step 1: Register user
    const registration = await request(app)
      .post("/api/users/register")
      .send(testUser);

    expect(registration.statusCode).toBe(201);

    userId = registration.body.user.user_id;

    // Step 2: Login and get onboarding token
    const login = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: testUser.pin,
      });

    expect(login.statusCode).toBe(200);
    onboardingToken = login.body.token;

    // Step 3: Create family
    const family = await request(app)
      .post("/api/families")
      .set("Authorization", `Bearer ${onboardingToken}`)
      .send({
        family_name: "Change PIN Test Family",
      });

    expect(family.statusCode).toBe(201);

    familyId = family.body.family.family_id;
    accessToken = family.body.access_token;
  }, 30000);

  afterAll(async () => {
    try {
      if (familyId) {
        await pool.execute(
          "DELETE FROM family_members WHERE family_id = ?",
          [familyId]
        );

        await pool.execute(
          "DELETE FROM families WHERE family_id = ?",
          [familyId]
        );
      }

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

  test("Should reject incorrect current PIN", async () => {
    const response = await request(app)
      .post("/api/users/change-pin")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        current_pin: "111111",
        new_pin: newPin,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe("Current PIN is incorrect");
  });

  test("Should reject invalid new PIN format", async () => {
    const response = await request(app)
      .post("/api/users/change-pin")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        current_pin: testUser.pin,
        new_pin: "12345",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "PIN must contain exactly 6 digits"
    );
  });

  test("Should reject the same current and new PIN", async () => {
    const response = await request(app)
      .post("/api/users/change-pin")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        current_pin: testUser.pin,
        new_pin: testUser.pin,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "New PIN must be different from current PIN"
    );
  });

  test("Should successfully change PIN", async () => {
    const response = await request(app)
      .post("/api/users/change-pin")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        current_pin: testUser.pin,
        new_pin: newPin,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe(
      "PIN changed successfully. Please log in again."
    );
  });

  test("Should reject the old ACCESS token after PIN change", async () => {
    const response = await request(app)
      .get("/api/users/protected-test")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(401);
  });

  test("Should reject login using the old PIN", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: testUser.pin,
      });

    expect(response.statusCode).toBe(401);
  });

  test("Should allow login using the new PIN", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: newPin,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.token_type).toBe("ACCESS");
  });
});
