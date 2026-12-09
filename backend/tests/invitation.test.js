
const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Family Invitation API Tests", () => {
  jest.setTimeout(30000);

  const admin = {
    username: "inviteadmin01",
    full_name: "Invitation Admin",
    pin: "583921",
  };

  const member = {
    username: "invitemember01",
    full_name: "Invitation Member",
    pin: "684219",
  };

  let adminId;
  let memberId;
  let familyId;
  let adminToken;
  let invitationToken;

  beforeAll(async () => {
    // Register Admin.
    const registration = await request(app)
      .post("/api/users/register")
      .send(admin);

    expect(registration.statusCode).toBe(201);
    adminId = registration.body.user.user_id;

    // Login Admin.
    const login = await request(app)
      .post("/api/users/login")
      .send({
        username: admin.username,
        pin: admin.pin,
      });

    expect(login.statusCode).toBe(200);

    // Create family.
    const familyResponse = await request(app)
      .post("/api/families")
      .set("Authorization", `Bearer ${login.body.token}`)
      .send({ family_name: "Invitation Test Family" });

    expect(familyResponse.statusCode).toBe(201);

    familyId = familyResponse.body.family.family_id;
    adminToken = familyResponse.body.access_token;
  });

  afterAll(async () => {
    try {
      if (familyId) {
        await pool.execute(
          "DELETE FROM family_invitations WHERE family_id = ?",
          [familyId]
        );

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

  test("Admin should create an invitation", async () => {
    const response = await request(app)
      .post("/api/family-invitations/create")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        invited_username: member.username,
      });

    if (response.body.invitation_token) {
      invitationToken = response.body.invitation_token;
    }

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe(
      "Invitation created successfully"
    );
    expect(response.body.invited_username).toBe(member.username);
    expect(response.body).toHaveProperty("invitation_token");
  });

  test("Admin should not create a duplicate active invitation", async () => {
    const response = await request(app)
      .post("/api/family-invitations/create")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        invited_username: member.username,
      });

    expect(response.statusCode).toBe(400);
  });

  test("Invalid invitation token should be rejected", async () => {
    const response = await request(app)
      .post("/api/family-invitations/accept")
      .send({
        invitation_token: "invalid-invitation-token",
        username: member.username,
        full_name: member.full_name,
        pin: member.pin,
      });

    expect(response.statusCode).toBe(400);
  });

  test("Member should accept a valid invitation", async () => {
    const response = await request(app)
      .post("/api/family-invitations/accept")
      .send({
        invitation_token: invitationToken,
        username: member.username,
        full_name: member.full_name,
        pin: member.pin,
      });

    if (response.body.user?.user_id) {
      memberId = response.body.user.user_id;
    }

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe(
      "Invitation accepted successfully"
    );
    expect(response.body.user.username).toBe(member.username);
    expect(response.body.user.role).toBe("MEMBER");
    expect(response.body.user.account_status).toBe("ACTIVE");
  });

  test("Invitation should not be accepted twice", async () => {
    const response = await request(app)
      .post("/api/family-invitations/accept")
      .send({
        invitation_token: invitationToken,
        username: member.username,
        full_name: member.full_name,
        pin: member.pin,
      });

    expect(response.statusCode).toBe(400);
  });

  test("Member should not create another invitation", async () => {
    const memberLogin = await request(app)
      .post("/api/users/login")
      .send({
        username: member.username,
        pin: member.pin,
      });

    expect(memberLogin.statusCode).toBe(200);

    const response = await request(app)
      .post("/api/family-invitations/create")
      .set("Authorization", `Bearer ${memberLogin.body.token}`)
      .send({
        invited_username: "anothermember01",
      });

    expect(response.statusCode).toBe(403);
  });

  test("Family should contain Admin and accepted Member", async () => {
    const [members] = await pool.execute(
      `SELECT user_id, role
       FROM family_members
       WHERE family_id = ?`,
      [familyId]
    );

    expect(members).toHaveLength(2);
    expect(members.some((item) => item.role === "ADMIN")).toBe(true);
    expect(members.some((item) => item.role === "MEMBER")).toBe(true);
  });
});
