# Family Expense Hub – Backend API Documentation

**Version:** 1.0.0  
**Module:** Module 01 – Authentication & Family Management  
**Backend:** Node.js, Express.js  
**Database:** TiDB Cloud (MySQL compatible)  
**Authentication:** JWT  
**PIN Encryption:** bcrypt  
**Testing:** Jest and Supertest  
**Status:** Module 01 implementation completed

---

## 1. Project Overview

Family Expense Hub is a family-oriented financial management application that allows family members to manage shared household expenses, budgets, savings and financial activities through one centralized platform.

This document describes the backend APIs implemented for Module 01, including user authentication, family creation, invitations, PIN recovery and session management.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API framework |
| MySQL / TiDB Cloud | Relational database |
| mysql2 | Database connectivity |
| bcrypt | Secure PIN hashing |
| JSON Web Token | Authentication |
| dotenv | Environment configuration |
| Jest | Unit and integration testing |
| Supertest | HTTP API testing |
| Nodemon | Development server |

## 3. API Configuration

**Local base URL**

`http://localhost:5000`

**API prefix:** `/api`

All request bodies containing JSON should use:

`Content-Type: application/json`

## 4. Complete API Endpoint List

### 4.1 User Authentication

| No. | Method | Endpoint | Access |
|---|---|---|---|
| 1 | POST | `/api/users/register` | Public |
| 2 | POST | `/api/users/login` | Public |
| 3 | POST | `/api/users/logout` | ACCESS token |
| 4 | POST | `/api/users/change-pin` | ACCESS token |
| 5 | GET | `/api/users/protected-test` | ACCESS token; development only |

### 4.2 Family Management

| No. | Method | Endpoint | Access |
|---|---|---|---|
| 6 | POST | `/api/families` | ONBOARDING token |

### 4.3 Family Invitations

| No. | Method | Endpoint | Access |
|---|---|---|---|
| 7 | POST | `/api/family-invitations/create` | ACCESS token + ADMIN |
| 8 | POST | `/api/family-invitations/accept` | Invitation token |

### 4.4 PIN Recovery

| No. | Method | Endpoint | Access |
|---|---|---|---|
| 9 | POST | `/api/pin-recovery/generate` | ACCESS token + ADMIN |
| 10 | POST | `/api/pin-recovery/reset` | Reset token in request body |

### 4.5 System Health

| No. | Method | Endpoint | Access |
|---|---|---|---|
| 11 | GET | `/api/health` | Public |
| 12 | GET | `/api/db-health` | Public |

**Total: 12 API endpoints.**

---

## 5. API Details

### 5.1 Register User

**Endpoint:** `POST /api/users/register`

Purpose: Registers a new family member account.

Request body:

```json
{
  "username": "member01",
  "full_name": "Family Member",
  "pin": "123456"
}
```

Expected success status: `201 Created`

Validation:
- Username must be valid and unique.
- Full name must contain 2–100 characters.
- PIN must contain exactly six digits.
- PIN is stored as a bcrypt hash.
- New user account status is PENDING.

Possible error statuses: 400, 409, 500.

### 5.2 Login User

**Endpoint:** `POST /api/users/login`

Purpose: Authenticates a registered user using username and PIN.

Request body:

```json
{
  "username": "member01",
  "pin": "123456"
}
```

Expected success status: `200 OK`

Authentication tokens:
- ONBOARDING token for initial family setup.
- ACCESS token for active users.

Security:
- Five failed login attempts trigger temporary account lockout.
- Lockout duration is 15 minutes.
- Successful login resets failed login attempts.
- Suspended accounts cannot log in.

Possible error statuses: 400, 401, 403, 429, 500.

### 5.3 Logout User

**Endpoint:** `POST /api/users/logout`

Authentication: ACCESS token.

Purpose: Invalidates the current session.

Implementation:
- Increments the user's token version.
- Previously issued tokens become invalid when checked by authentication middleware.

Expected success status: `200 OK`.

### 5.4 Change PIN

**Endpoint:** `POST /api/users/change-pin`

Authentication: ACCESS token.

Request body:

```json
{
  "current_pin": "123456",
  "new_pin": "654321"
}
```

Purpose: Allows an authenticated user to change their PIN.

Validation:
- Current PIN must be correct.
- New PIN must contain exactly six digits.
- New PIN must differ from the current PIN.

Security:
- New PIN is hashed using bcrypt.
- Token version is incremented to invalidate existing sessions.

Expected success status: `200 OK`.

### 5.5 Protected Test API

**Endpoint:** `GET /api/users/protected-test`

Authentication: ACCESS token.

Purpose: Tests JWT authentication and protected route access.

Availability: Development environment only. This endpoint is excluded in production.

### 5.6 Create Family

**Endpoint:** `POST /api/families`

Authentication: ONBOARDING token.

Request body:

```json
{
  "family_name": "Gowra Family"
}
```

Expected success status: `201 Created`.

Business rules:
- Only eligible PENDING users can create a family.
- Family name must contain 2–100 characters.
- Family creator automatically becomes ADMIN.
- User account is activated after successful family creation.
- An ACCESS token is issued.
- A user can belong to only one family.

### 5.7 Create Family Invitation

**Endpoint:** `POST /api/family-invitations/create`

Authentication: ACCESS token + ADMIN role.

Request body:

```json
{
  "invited_username": "member02"
}
```

Expected success status: `201 Created`.

Business rules:
- Only family ADMIN can create invitations.
- Invitation token is generated securely.
- SHA-256 hash of the token is stored in the database.
- Invitation expires after 24 hours.
- Maximum family capacity is four members.
- Pending, unexpired invitations count towards family capacity.
- Duplicate active invitations within the same family are rejected.

### 5.8 Accept Family Invitation

**Endpoint:** `POST /api/family-invitations/accept`

Authentication: Invitation token.

Request body:

```json
{
  "invitation_token": "<INVITATION_TOKEN>",
  "username": "member02",
  "full_name": "Family Member Two",
  "pin": "123456"
}
```

Expected success status: `201 Created`.

Business rules:
- Invitation must be valid and unused.
- Invitation must not be expired.
- Username must match the invited username.
- New member receives MEMBER role.
- New user account is created as ACTIVE.
- Family capacity is checked transactionally.
- Invitation is marked as accepted after successful registration.

### 5.9 Generate PIN Reset Token

**Endpoint:** `POST /api/pin-recovery/generate`

Authentication: ACCESS token + ADMIN role.

Purpose: Allows a family administrator to generate a PIN recovery token for an active family member.

Request body:

```json
{
  "member_id": 102
}
```

Expected success status: `201 Created`.

Security:
- Only an administrator can generate a reset token.
- Target member must belong to the same family.
- Token is securely generated.
- SHA-256 hash is stored in the database.
- Token expires after 15 minutes.
- Previous unused reset tokens are invalidated.

### 5.10 Reset PIN

**Endpoint:** `POST /api/pin-recovery/reset`

Authentication: Reset token supplied in request body.

Request body:

```json
{
  "reset_token": "<RESET_TOKEN>",
  "new_pin": "654321"
}
```

Expected success status: `200 OK`.

Validation:
- Reset token must be valid.
- Token must not be expired.
- Token must not have been used already.
- New PIN must contain exactly six digits.

Security:
- New PIN is hashed using bcrypt.
- Reset token is marked as used.
- Login lockout details are reset.
- Token version is incremented to invalidate existing sessions.

### 5.11 API Health Check

**Endpoint:** `GET /api/health`

Authentication: Not required.

Purpose: Checks whether the backend API is running.

Expected success status: `200 OK`.

### 5.12 Database Health Check

**Endpoint:** `GET /api/db-health`

Authentication: Not required.

Purpose: Checks database connectivity and verifies the configured database.

Expected success status: `200 OK`.

Returns `503 Service Unavailable` if the database connection or health check fails.

---

## 6. Authentication and Authorization

### Token Types

| Token | Purpose |
|---|---|
| ONBOARDING | Initial family setup |
| ACCESS | Authenticated application access |
| Invitation token | Family invitation acceptance |
| PIN reset token | PIN recovery |

### Authorization Roles

| Permission | ADMIN | MEMBER |
|---|---|---|
| Create family | During onboarding | No |
| Create family invitations | Yes | No |
| Access protected resources | Yes | Yes |
| Generate member PIN reset token | Yes | No |
| Accept invitation | Invitation flow | Invitation flow |

Authorization middleware verifies the user's identity, account status, family membership and role before allowing protected operations.

---

## 7. Database Structure

The Module 01 backend uses the following database tables:

| Table | Purpose |
|---|---|
| users | User accounts, PIN hashes, account status and token version |
| families | Family information |
| family_members | Family membership and role management |
| family_invitations | Invitation token hashes and expiry |
| pin_reset_tokens | PIN recovery token records |

### Important Database Rules

- Usernames are unique.
- User PINs are stored as bcrypt hashes.
- A user can belong to only one family.
- Family membership is associated with ADMIN or MEMBER roles.
- Invitation and reset tokens are stored as hashes.
- Family capacity is limited to four members.

---

## 8. Security Implementation

The following security measures are implemented:

1. bcrypt PIN hashing.
2. JWT-based authentication.
3. Separate ONBOARDING and ACCESS tokens.
4. Token version validation.
5. Role-based authorization.
6. Parameterized SQL queries.
7. Login attempt lockout.
8. Secure invitation token generation.
9. SHA-256 token hashing.
10. Single-use PIN reset tokens.
11. Database transactions for family operations.
12. Family capacity enforcement.
13. Session invalidation after logout and PIN changes.
14. Request body validation.
15. Restricted CORS configuration.
16. JSON request payload size limit.

---

## 9. Environment Configuration

The backend uses environment variables for configuration.

| Variable | Purpose |
|---|---|
| PORT | Backend server port |
| DB_HOST | Database hostname |
| DB_PORT | Database port |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| DB_NAME | Database name |
| DB_SSL | SSL configuration |
| DB_CA_PATH | CA certificate path |
| JWT_SECRET | JWT signing secret |
| JWT_EXPIRES_IN | Token expiration |
| FRONTEND_URL | Allowed frontend origin |

**Security note:** Real credentials and secret keys must never be committed to GitHub. Use `.env.example` for placeholder configuration.

---

## 10. Testing

Testing framework: Jest  
HTTP testing library: Supertest

Latest previously confirmed test result:

| Metric | Result |
|---|---:|
| Test suites passed | 9 |
| Tests passed | 42 |
| Test suites failed | 0 |
| Tests failed | 0 |

### Test Coverage Areas

- User registration and authentication.
- Login lockout.
- PIN change.
- Family creation.
- Family capacity.
- Invitation creation and acceptance.
- PIN recovery.
- Session invalidation.
- API and database health checks.

Run tests:

```bash
npm test
```

Run development server:

```bash
npm run dev
```

Run production server:

```bash
npm start
```

---

## 11. Future Backend Modules

The following APIs are planned for future development and are not part of the current Module 01 implementation.

| Module | Planned functionality |
|---|---|
| Expense Management | Add, update, delete and view expenses |
| Categories | Manage expense categories |
| Dashboard | Monthly family financial summary |
| Budget Planner | Create and monitor budgets |
| Savings Goals | Track savings progress |
| Recurring Bills | Manage recurring payments |
| Grocery Management | Shopping lists and purchase tracking |
| Education Expenses | Child profiles and fee tracking |
| EMI and Loans | Installment and repayment tracking |
| Family Wishlist | Shared wishlist management |
| Reports | Financial reports and exports |
| Notifications | Family activity notifications |

---

## 12. Module 01 Completion Summary

Module 01 establishes the backend foundation of Family Expense Hub.

Implemented functionality:
- User registration and login.
- Secure PIN management.
- JWT authentication.
- Family creation.
- Family member invitations.
- Role-based access control.
- PIN recovery.
- Session management.
- Database health monitoring.
- Automated API testing.

**Module status:** Backend implementation completed.

**Next development phase:** Module 02 – React Frontend Development.

---

**Project:** Family Expense Hub  
**Document:** Backend API Documentation  
**Version:** 1.0.0