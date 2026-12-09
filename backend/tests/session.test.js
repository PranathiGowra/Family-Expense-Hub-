
const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Session Management Tests", () => {
  jest.setTimeout(30000);

  const testUser = {
    username: `sessiontest${Date.now()}`,
    full_name: "Session Test User",
    pin: "482619",
  };

  let userId;
  let familyId;
  let onboardingToken;
  let accessToken;

  beforeAll(async () => {
    // Step 1: Register a new user
    const registration = await request(app)
      .post("/api/users/register")
      .send(testUser);

    expect(registration.statusCode).toBe(201);

    userId = registration.body.user.user_id;

    // Step 2: Login and obtain onboarding token
    const login = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: testUser.pin,
      });

    expect(login.statusCode).toBe(200);
    expect(login.body.token_type).toBe("ONBOARDING");

    onboardingToken = login.body.token;

    // Step 3: Create a family
    const family = await request(app)
      .post("/api/families")
      .set("Authorization", `Bearer ${onboardingToken}`)
      .send({
        family_name: "Session Test Family",
      });

    expect(family.statusCode).toBe(201);

    familyId = family.body.family.family_id;

    // Step 4: Obtain ACCESS token
    accessToken = family.body.access_token;

    expect(accessToken).toBeDefined();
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

  test("Should logout successfully", async () => {
    const response = await request(app)
      .post("/api/users/logout")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
  });

  test("Should reject the old ACCESS token after logout", async () => {
    const response = await request(app)
      .get("/api/users/protected-test")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(401);
  });
});
