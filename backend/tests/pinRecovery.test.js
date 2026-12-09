
const request = require("supertest");
const bcrypt = require("bcrypt");
const app = require("../app");
const pool = require("../config/db");

describe("PIN Recovery API Tests", () => {
  jest.setTimeout(30000);

  const initialPin = "583921";
  const newPin = "739152";

  const admin = {
    username: `pinadmin${Date.now()}`,
    full_name: "PIN Recovery Admin",
    pin: initialPin,
  };

  const member = {
    username: `pinmember${Date.now()}`,
    full_name: "PIN Recovery Member",
  };

  let adminId;
  let memberId;
  let familyId;
  let adminToken;
  let resetToken;

  beforeAll(async () => {
    // 1. Register Admin.
    const registration = await request(app)
      .post("/api/users/register")
      .send(admin);

    expect(registration.statusCode).toBe(201);
    adminId = registration.body.user.user_id;

    // 2. Login Admin.
    const login = await request(app)
      .post("/api/users/login")
      .send({
        username: admin.username,
        pin: initialPin,
      });

    expect(login.statusCode).toBe(200);

    // 3. Create Family.
    const familyResponse = await request(app)
      .post("/api/families")
      .set("Authorization", `Bearer ${login.body.token}`)
      .send({
        family_name: "PIN Recovery Test Family",
      });

    expect(familyResponse.statusCode).toBe(201);

    familyId = familyResponse.body.family.family_id;
    adminToken = familyResponse.body.access_token;

    // 4. Create an active family member for testing.
    const pinHash = await bcrypt.hash("684219", 12);

    const [memberResult] = await pool.execute(
      `INSERT INTO users
       (username, full_name, pin_hash, account_status)
       VALUES (?, ?, ?, 'ACTIVE')`,
      [member.username, member.full_name, pinHash]
    );

    memberId = memberResult.insertId;

    await pool.execute(
      `INSERT INTO family_members
       (user_id, family_id, role)
       VALUES (?, ?, 'MEMBER')`,
      [memberId, familyId]
    );
  });

  afterAll(async () => {
    try {
      if (memberId) {
        await pool.execute(
          "DELETE FROM pin_reset_tokens WHERE user_id = ? OR requested_by = ?",
          [memberId, adminId]
        );
      }

      if (adminId) {
        await pool.execute(
          "DELETE FROM pin_reset_tokens WHERE requested_by = ?",
          [adminId]
        );
      }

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

      if (memberId) {
        await pool.execute(
          "DELETE FROM users WHERE user_id = ?",
          [memberId]
        );
      }

      if (adminId) {
        await pool.execute(
          "DELETE FROM users WHERE user_id = ?",
          [adminId]
        );
      }
    } finally {
      await pool.end();
    }
  });

  // Test 1: Admin generates a PIN reset token.
  test("Admin should generate a PIN reset token", async () => {
    const response = await request(app)
      .post("/api/pin-recovery/generate")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        member_id: memberId,
      });

    if (response.body.reset_token) {
      resetToken = response.body.reset_token;
    }

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty("reset_token");
    expect(response.body.username).toBe(member.username);
    expect(response.body.expires_in_minutes).toBe(15);
  });

  // Test 2: Invalid reset token is rejected.
  test("Invalid reset token should be rejected", async () => {
    const response = await request(app)
      .post("/api/pin-recovery/reset")
      .send({
        reset_token: "invalid-reset-token",
        new_pin: newPin,
      });

    expect(response.statusCode).toBe(400);
  });

  // Test 3: Valid reset token changes the PIN.
  test("Valid reset token should reset the member PIN", async () => {
    const response = await request(app)
      .post("/api/pin-recovery/reset")
      .send({
        reset_token: resetToken,
        new_pin: newPin,
      });

    expect(response.statusCode).toBe(200);
  });

  // Test 4: A reset token cannot be reused.
  test("Reset token should not be reusable", async () => {
    const response = await request(app)
      .post("/api/pin-recovery/reset")
      .send({
        reset_token: resetToken,
        new_pin: initialPin,
      });

    expect(response.statusCode).toBe(400);
  });

  // Test 5: New PIN should allow login.
  test("Member should login successfully using the new PIN", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({
        username: member.username,
        pin: newPin,
      });

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty("token");
  });

  // Test 6: Old PIN should no longer work.
  test("Member should not login using the old PIN", async () => {
    const response = await request(app)
      .post("/api/users/login")
      .send({
        username: member.username,
        pin: "684219",
      });

    expect(response.statusCode).toBe(401);
  });
});
