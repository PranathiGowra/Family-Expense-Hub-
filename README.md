# Family Expense Hub

A centralized family finance management application designed to help family members track shared expenses, manage household budgets, monitor savings and understand their financial activities.

## 1. Project Overview

Most expense-tracking applications focus on individual users. Families often manage household expenses across different people, making it difficult to understand total spending, track shared payments and plan savings.

**Family Expense Hub** addresses this problem by providing one shared financial workspace where family members can contribute expenses and monitor household finances.

The application is being developed with a focus on security, simplicity and usability for all family members.

## 2. Problem Statement

Families frequently manage financial activities through notebooks, spreadsheets, messaging applications or separate expense trackers.

This creates challenges such as:

- Difficulty tracking total household expenses.
- Lack of visibility into shared spending.
- Difficulty managing monthly budgets.
- Unorganized grocery and household purchase records.
- Challenges tracking school fees, EMIs and recurring bills.
- Limited understanding of savings and spending patterns.

Family Expense Hub aims to organize these activities in one centralized platform.

## 3. Project Objectives

- Provide a shared family expense management system.
- Allow individual family members to record expenses.
- Track shared and private financial activities.
- Manage household budgets and savings goals.
- Monitor recurring bills and installments.
- Provide monthly reports and spending insights.
- Maintain secure family accounts and role-based access.

## 4. Key Features

### Implemented – Module 01

- User registration and login.
- Six-digit PIN authentication.
- Secure PIN hashing using bcrypt.
- JWT-based authentication.
- Family creation and onboarding.
- Family member invitations.
- ADMIN and MEMBER roles.
- PIN recovery.
- Session management and logout.
- Login attempt lockout.
- API and database health checks.

### Planned – Upcoming Modules

**Expense Management**
- Add, edit and delete expenses.
- Shared and private expenses.
- Expense categories.
- Search and filtering.

**Family Dashboard**
- Monthly income and expense summaries.
- Category-wise spending charts.
- Family spending overview.

**Budget and Savings**
- Monthly budget planning.
- Budget utilization tracking.
- Savings goals and progress.

**Household Management**
- Grocery and vegetable tracking.
- Weekly and monthly shopping lists.
- Furniture and appliance purchases.
- EMI and loan tracking.
- Recurring bills.

**Education Management**
- Multiple child profiles.
- School and college fee tracking.
- Installment and due-date management.
- Payment history.

**Reports and Insights**
- Monthly financial reports.
- Expense exports.
- AI-powered spending insights (future enhancement).

## 5. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | TiDB Cloud (MySQL compatible) |
| Database Driver | mysql2 |
| Authentication | JSON Web Token |
| Password/PIN Hashing | bcrypt |
| API Testing | Jest, Supertest |
| Development Tools | VS Code, Postman |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel – planned |
| Backend Deployment | Render – planned |

## 6. System Architecture

```text
             FAMILY MEMBERS
                    |
                    v
             REACT FRONTEND
                    |
                    v
              REST APIs
                    |
                    v
          NODE.JS + EXPRESS
                    |
          +---------+---------+
          |         |         |
          v         v         v
      Controllers Services Middleware
                    |
                    v
                MYSQL DB
               (TiDB Cloud)
```

The frontend communicates with the backend through REST APIs. The backend handles business logic, authentication, authorization and database operations.

## 7. Project Structure

```text
family-expense-hub/
│
├── backend/
│   ├── certs/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   ├── jest.config.js
│   ├── package.json
│   ├── package-lock.json
│   └── API_DOCUMENTATION.md
│
├── database/
│
├── frontend/
│
├── README.md
└── .gitignore
```

*The structure will expand as additional modules are implemented.*

## 8. Database Overview

The application uses TiDB Cloud with MySQL compatibility.

### Module 01 Tables

| Table | Purpose |
|---|---|
| users | Stores user account information |
| families | Stores family information |
| family_members | Manages family membership and roles |
| family_invitations | Stores family invitation records |
| pin_reset_tokens | Manages PIN recovery tokens |

Database security includes parameterized queries, hashed PINs and hashed recovery tokens.

## 9. Local Development Setup

### Prerequisites

Install:

- Node.js and npm.
- Git.
- VS Code.
- MySQL-compatible database access.

### Clone the repository

```bash
git clone https://github.com/PranathiGowra/Family-Expense-Hub-.git
```

### Navigate to the backend

```bash
cd Family-Expense-Hub-/backend
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file inside the backend directory using `.env.example` as a reference.

Configure the required database connection, SSL certificate path, JWT secret and frontend origin.

Never commit actual environment secrets.

### Start development server

```bash
npm run dev
```

### Start production server locally

```bash
npm start
```

## 10. API Documentation

Detailed backend API documentation is maintained separately.

**Documentation location:**

`backend/API_DOCUMENTATION.md`

Module 01 includes APIs for:

- User registration and login.
- Logout and PIN change.
- Family creation.
- Family invitations.
- PIN recovery.
- API health checks.
- Database health checks.

## 11. Testing

The backend uses Jest and Supertest for automated testing.

Run the test suite:

```bash
npm test
```

Latest previously confirmed test result:

| Metric | Result |
|---|---:|
| Test suites passed | 9 |
| Tests passed | 42 |
| Failed tests | 0 |

Test coverage includes authentication, PIN management, family creation, invitations, family capacity, PIN recovery, sessions and health checks.

## 12. Security

Security measures implemented in Module 01 include:

- bcrypt PIN hashing.
- JWT authentication.
- Token version validation.
- Role-based access control.
- Login attempt lockout.
- Secure token generation.
- SHA-256 token hashing.
- Single-use recovery tokens.
- Database transactions.
- Restricted CORS configuration.
- Request validation.
- Environment-based secrets management.

## 13. Deployment Roadmap

| Component | Planned Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | TiDB Cloud |

Deployment configuration and production validation will be completed as the application progresses.

## 14. Future Enhancements

- OCR-based bill scanning.
- Bank statement import.
- AI-powered spending analysis.
- Automated budget recommendations.
- Investment tracking.
- Notifications and reminders.
- Multilingual interface.
- Voice-based expense entry.

## 15. Development Roadmap

| Module | Scope | Status |
|---|---|---|
| Module 01 | Authentication and Family Management | Completed |
| Module 02 | React Frontend and Authentication UI | Upcoming |
| Module 03 | Expense Management | Planned |
| Module 04 | Family Dashboard | Planned |
| Module 05 | Budget and Savings | Planned |
| Module 06 | Household and Education Management | Planned |
| Module 07 | Reports and Analytics | Planned |
| Module 08 | Testing, Deployment and Final Integration | Planned |

## 16. Repository

GitHub: https://github.com/PranathiGowra/Family-Expense-Hub-

## 17. Project Status

**Current milestone:** Module 01 – Backend Authentication and Family Management completed.

The project is being developed incrementally, with an emphasis on secure backend architecture, maintainable code, automated testing and practical family-oriented financial management.

---

**Family Expense Hub – Manage Family Finances Together.**