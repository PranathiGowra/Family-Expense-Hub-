
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const pool = require("../config/db");

describe("Family Onboarding API Tests", () => {
  const testUser = {
    username: "familyjest01",
    full_name: "Family Jest User",
    pin: "583921",
  };

  let userId;
  let onboardingToken;
  let accessToken;
  let familyId;

  beforeAll(async () => {
    const registration = await request(app)
      .post("/api/users/register")
      .send(testUser);

    expect(registration.statusCode).toBe(201);

    userId = registration.body.user.user_id;

    const login = await request(app)
      .post("/api/users/login")
      .send({
        username: testUser.username,
        pin: testUser.pin,
      });

    expect(login.statusCode).toBe(200);
    expect(login.body.token_type).toBe("ONBOARDING");

    onboardingToken = login.body.token;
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

  test("Should reject family creation without a token", async () => {
    const response = await request(app)
      .post("/api/families")
      .send({ family_name: "Jest Test Family" });

    expect(response.statusCode).toBe(401);
  });

  test("Should reject an invalid token", async () => {
    const response = await request(app)
      .post("/api/families")
      .set("Authorization", "Bearer invalid-token")
      .send({ family_name: "Jest Test Family" });

    expect(response.statusCode).toBe(401);
  });

  test("Should reject an ACCESS token", async () => {
    const wrongToken = jwt.sign(
      {
        user_id: userId,
        username: testUser.username,
        token_type: "ACCESS",
        token_version: 0,
      },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .post("/api/families")
      .set("Authorization", `Bearer ${wrongToken}`)
      .send({ family_name: "Jest Test Family" });

    expect(response.statusCode).toBe(403);
  });

  test("Should create a family using a valid ONBOARDING token", async () => {
    const response = await request(app)
      .post("/api/families")
      .set("Authorization", `Bearer ${onboardingToken}`)
      .send({ family_name: "Jest Test Family" });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe("Family created successfully");
    expect(response.body.family.family_name).toBe("Jest Test Family");
    expect(response.body.family.role).toBe("ADMIN");
    expect(response.body).toHaveProperty("access_token");

    familyId = response.body.family.family_id;
    accessToken = response.body.access_token;

    const [users] = await pool.execute(
      "SELECT account_status FROM users WHERE user_id = ?",
      [userId]
    );

    expect(users[0].account_status).toBe("ACTIVE");
  }, 30000);

  test("Should reject reuse of the old ONBOARDING token", async () => {
    const response = await request(app)
      .post("/api/families")
      .set("Authorization", `Bearer ${onboardingToken}`)
      .send({ family_name: "Another Test Family" });

    expect(response.statusCode).toBe(401);
  });

  test("New ACCESS token should access protected user route", async () => {
    const response = await request(app)
      .get("/api/users/protected-test")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(response.statusCode).toBe(200);
    expect(Number(response.body.user.user_id)).toBe(Number(userId));
  });
}, 30000);
