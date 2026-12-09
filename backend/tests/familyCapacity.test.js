
const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

describe("Family Capacity API Tests", () => {
  jest.setTimeout(60000);

  const uniqueId = Date.now();

  const admin = {
    username: `capacityadmin${uniqueId}`,
    full_name: "Capacity Admin",
    pin: "583921",
  };

  const members = [1, 2, 3, 4].map((number) => ({
    username: `capacitymember${uniqueId}${number}`,
    full_name: `Capacity Member ${number}`,
    pin: "684219",
  }));

  let adminId;
  let familyId;
  let adminToken;
  const invitationTokens = [];
  const createdMemberIds = [];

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
      .send({
        family_name: "Capacity Test Family",
      });

    expect(familyResponse.statusCode).toBe(201);

    familyId = familyResponse.body.family.family_id;
    adminToken = familyResponse.body.access_token;
  }, 60000);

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

      for (const userId of createdMemberIds) {
        await pool.execute(
          "DELETE FROM users WHERE user_id = ?",
          [userId]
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
  }, 60000);

  test("Should allow three pending invitations for the family", async () => {
    for (let i = 0; i < 3; i++) {
      const response = await request(app)
        .post("/api/family-invitations/create")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          invited_username: members[i].username,
        });

      expect(response.statusCode).toBe(201);

      invitationTokens[i] = response.body.invitation_token;
    }

    expect(invitationTokens).toHaveLength(3);
  });

  test("Should reject a fourth pending invitation", async () => {
    const response = await request(app)
      .post("/api/family-invitations/create")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        invited_username: members[3].username,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "Family member limit of 4 reached"
    );
  });

  test("Expired invitations should release reserved slots", async () => {
    // Expire the first pending invitation.
    const crypto = require("crypto");

    const tokenHash = crypto
      .createHash("sha256")
      .update(invitationTokens[0])
      .digest("hex");

    await pool.execute(
      `UPDATE family_invitations
       SET expires_at = DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 1 HOUR)
       WHERE token_hash = ?`,
      [tokenHash]
    );

    // A new invitation should now be allowed.
    const response = await request(app)
      .post("/api/family-invitations/create")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        invited_username: members[3].username,
      });

    expect(response.statusCode).toBe(201);

    invitationTokens[3] = response.body.invitation_token;
  });

 
test("Should safely handle concurrent invitation acceptance", async () => {
  const activeIndexes = [1, 2, 3];

  const responses = await Promise.all(
    activeIndexes.map((index) =>
      request(app)
        .post("/api/family-invitations/accept")
        .send({
          invitation_token: invitationTokens[index],
          username: members[index].username,
          full_name: members[index].full_name,
          pin: members[index].pin,
        })
    )
  );

  for (const response of responses) {
    expect(response.statusCode).toBe(201);
    expect(response.body.user.role).toBe("MEMBER");

    createdMemberIds.push(response.body.user.user_id);
  }
});

  test("Family should never contain more than four members", async () => {
    const [familyMembers] = await pool.execute(
      `SELECT user_id, role
       FROM family_members
       WHERE family_id = ?`,
      [familyId]
    );

    expect(familyMembers).toHaveLength(4);

    const adminCount = familyMembers.filter(
      (member) => member.role === "ADMIN"
    ).length;

    expect(adminCount).toBe(1);
  });

  test("Should reject another invitation when family is full", async () => {
    const response = await request(app)
      .post("/api/family-invitations/create")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        invited_username: `extra${uniqueId}`,
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe(
      "Family member limit of 4 reached"
    );
  });
});
