# FAMILY EXPENSE HUB
## Document 0 – Project Charter & Foundation Document

| Document Information | Details |
|---|---|
| Project Name | Family Expense Hub |
| Document ID | FEH-DOC-000 |
| Version | 1.0 |
| Status | Draft – For Review |
| Project Type | Full-Stack Family Finance & Household Management Platform |
| Development Approach | SDLC with Professional DevOps Practices |
| Repository | https://github.com/PranathiGowra/Family-Expense-Hub- |

---

# 1. Project Overview

## 1.1 Project Description

Family Expense Hub is a centralized family finance and household management platform designed to help families manage their financial activities, household purchases, recurring payments, educational expenses, savings goals, and financial commitments.

The platform will allow multiple family members to maintain individual accounts while participating in a shared family financial environment.

It will provide separate personal and shared expense management, grocery and inventory tracking, education fee management, loan and EMI tracking, budgeting, savings, and financial reporting.

The long-term vision is to build an intelligent, secure, accessible, and scalable household management platform that simplifies everyday financial decisions.

## 1.2 Project Vision

To create a simple and intelligent digital platform that helps families understand, organize, and manage their household finances in one place.

## 1.3 Project Mission

- Simplify everyday expense tracking.
- Improve transparency in shared family spending.
- Protect individual financial privacy.
- Organize household purchases and consumption.
- Track educational expenses and financial commitments.
- Encourage disciplined budgeting and savings.
- Help families make informed financial decisions.

---

# 2. Problem Statement

Many families manage their financial activities using notebooks, spreadsheets, messaging applications, and memory.

This creates several problems:

1. Personal and shared expenses are difficult to distinguish.
2. Household purchases are not consistently tracked.
3. Grocery quantities and remaining stock are difficult to monitor.
4. Children's school fees and installment payments can be forgotten.
5. EMI payments and outstanding loans are difficult to monitor.
6. Family savings goals are not centrally managed.
7. Family members may lack visibility into shared financial commitments.
8. Financial records are scattered across multiple places.
9. Families lack useful monthly spending summaries and comparisons.

Family Expense Hub aims to address these problems through one centralized platform.

---

# 3. Project Objectives

The primary objectives are:

- Provide individual accounts for family members.
- Support personal and shared expense management.
- Provide configurable privacy and sharing permissions.
- Track daily, weekly, and monthly household purchases.
- Maintain grocery stock and consumption records.
- Manage children's education expenses and payment schedules.
- Track EMIs, loans, bills, and other commitments.
- Maintain family budgets and savings goals.
- Provide a shared family wishlist.
- Generate useful reports and financial summaries.
- Introduce AI-assisted financial insights in a later phase.
- Provide a responsive and accessible user experience.

---

# 4. Target Users and Stakeholders

## 4.1 Primary Users

### Family Administrator
- Creates and manages the family group.
- Invites or registers family members.
- Manages roles and membership.
- Configures family-level settings.

### Family Member
- Maintains personal expenses.
- Records shared expenses.
- Views authorized family information.
- Contributes to shared goals and wishlist items.

### Parent / Guardian
- Manages children's education profiles.
- Tracks school fees, installments, and educational expenses.
- Manages household purchases and family commitments.

### Child Profile
- Represents a child whose educational expenses are managed by a parent or guardian.
- Does not necessarily require independent login access.

## 4.2 External Stakeholders

- Hosting providers.
- Database provider.
- Notification services.
- Object storage provider.
- Future AI service providers.

---

# 5. Project Scope

## 5.1 Functional Scope

The application will contain the following major functional areas.

### Module 1 – Family Management and Authentication
- Family creation and management.
- Individual member profiles.
- PIN-based login.
- Role and permission management.
- PIN change and recovery.
- Secure session management.

### Module 2 – Personal Expense Management
- Add, edit, view, and delete personal expenses.
- Expense categories.
- Payment methods.
- Date-wise and monthly records.
- Personal expense summaries.

### Module 3 – Shared Family Expenses
- Record shared household expenses.
- Assign expense contributors.
- Track shared spending.
- Provide authorized family visibility.
- Support expense splitting and reconciliation.

### Module 4 – Medical Expenses
- Record medical visits and purchases.
- Track medicine expenses.
- Maintain medical payment records.
- Store supporting receipts.

### Module 5 – Unexpected and Occasional Expenses
- Festivals and celebrations.
- Birthdays and family functions.
- Relatives visiting.
- Emergency purchases.
- Repairs and miscellaneous spending.

### Module 6 – Household Needs and Grocery Management

**Daily Essentials**
- Milk, curd, batter, and other daily requirements.
- Daily and monthly quantity tracking.

**Monthly Groceries**
- Rice, dal, oil, spices, flour, and household supplies.
- Monthly purchase records.

**Weekly Vegetables**
- Vegetable purchases.
- Quantity and price tracking.
- Remaining stock.
- Reuse and modify previous week's list.
- Consumption and wastage tracking.

**Weekly Fruits**
- Fruit purchases.
- Quantity and price tracking.
- Remaining stock and wastage.

**Special Weekly Purchases**
- Chicken, mutton, fish, and other special purchases.
- Weekly quantity and cost tracking.

### Module 7 – Children's Education Management
- Multiple child profiles.
- Academic year management.
- School and college fee tracking.
- Installment schedules.
- Paid and pending amounts.
- Books, uniforms, tuition, and coaching expenses.
- Educational trips and related expenses.
- Payment history and reminders.

### Module 8 – EMI and Loan Management
- Loan details.
- Lender information.
- Principal amount.
- Interest rate.
- Monthly EMI.
- Installment history.
- Outstanding balance.
- Payment due dates.

### Module 9 – Appliances and Household Assets
- Furniture and appliance records.
- Purchase price and date.
- Warranty information.
- Receipts.
- Repair and maintenance history.

### Module 10 – Personal Lending and Money Given
- Record money lent or given.
- Borrower details.
- Amount and date.
- Repayment tracking.
- Family visibility setting.

### Module 11 – Family Wishlist
- Shared purchase wishlist.
- Future trips and destinations.
- Experiences and activities.
- Estimated cost.
- Priority and target date.
- Comments and status tracking.
- Link wishlist items to savings goals.

### Module 12 – Budget Management
- Personal budgets.
- Family budgets.
- Category-wise budgets.
- Monthly budget comparisons.
- Spending threshold alerts.

### Module 13 – Savings and Emergency Funds
- Personal savings goals.
- Family savings goals.
- Emergency fund tracking.
- Contributions and withdrawals.
- Goal progress.

### Module 14 – Income and Cash Flow
- Salary and other income.
- Pension and rental income.
- Additional income sources.
- Monthly income and expense comparison.
- Cash flow summaries.
- Transfer handling to avoid double counting.

### Module 15 – Utility Bills and Recurring Payments
- Electricity.
- Water.
- Gas.
- Internet.
- Mobile recharges.
- Subscriptions.
- Recurring payment reminders.

### Module 16 – Home, Vehicle and Insurance Management
- Home maintenance.
- Vehicle fuel and servicing.
- Vehicle repairs.
- Insurance premiums and expiry dates.
- Registration and renewal reminders.

### Module 17 – Family Document Vault
- Bills and receipts.
- School payment documents.
- Warranty documents.
- Insurance documents.
- Loan-related documents.

### Module 18 – Reports and Analytics
- Monthly expense reports.
- Category-wise analysis.
- Personal versus shared expenses.
- Income versus expense.
- Savings reports.
- Grocery purchase comparisons.

### Module 19 – AI Financial Intelligence
- Spending pattern analysis.
- Unusual expense identification.
- Saving suggestions.
- Budget recommendations.
- Natural-language financial queries.
- Future spending predictions.

AI-generated insights must use verified financial calculations rather than inventing financial values.

### Module 20 – Notifications and Family Activity
- Payment reminders.
- School fee reminders.
- EMI reminders.
- Budget alerts.
- Family activity history.
- Important family notifications.

### Module 21 – Offline and Synchronization Support
- Future offline expense entry.
- Local pending records.
- Synchronization when connectivity returns.
- Conflict handling.

---

# 6. Out of Scope for the Initial Release

The following capabilities are not part of the initial MVP:

- Direct bank account integration.
- Automatic bank transaction imports.
- Online money transfers.
- Payment gateway integration.
- Automatic financial transactions.
- Full AI-powered financial advisor.
- Advanced offline synchronization.
- Automated receipt recognition.

These may be considered in future releases after the core application is stable.

---

# 7. User Roles and Privacy Principles

The platform must follow role-based access control.

## 7.1 Family Administrator
- Manages family membership and family settings.
- Does not automatically receive access to every member's private financial records.

## 7.2 Family Member
- Manages personal financial information.
- Views shared family records according to permissions.
- Contributes to authorized family activities.

## 7.3 Privacy Rules
- Personal expenses are private by default.
- Shared expenses are visible to authorized family members.
- Personal lending records have an explicit visibility option.
- Permissions must be enforced by the backend, not only by hiding frontend elements.
- Sensitive documents must be accessible only to authorized users.

---

# 8. Technology Stack

The following technologies are selected for the project.

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Languages | JavaScript, HTML, CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | TiDB Cloud Starter (MySQL compatible) |
| Database Driver | mysql2 |
| Authentication | Secure PIN hashing and JWT |
| Version Control | Git |
| Repository | GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| CI/CD | GitHub Actions |
| Containerization | Docker |
| Analytics | Python, Pandas |
| API Testing | Postman |
| Database Management | MySQL Workbench |

**Hosting note:** Provider free-tier availability and limitations will be re-evaluated during deployment. No permanent free-tier guarantee is assumed.

---

# 9. High-Level System Architecture

The planned architecture follows a client-server model.

## 9.1 Frontend
- React components.
- Pages and layouts.
- Forms and validations.
- API integration.
- Charts and reports.

## 9.2 Backend
- Express routes.
- Controllers.
- Business logic services.
- Authentication middleware.
- Authorization middleware.
- Database access layer.

## 9.3 Database
- Family and member records.
- Expense records.
- Grocery records.
- Education records.
- Financial commitments.
- Savings and budget records.
- Audit history.

## 9.4 Future Services
- Python analytics service.
- AI integration.
- Receipt processing.
- Notifications.
- Object storage for documents and images.

The frontend communicates with the backend through REST APIs. The backend validates requests, enforces permissions, and communicates with the database.

---

# 10. Non-Functional Requirements

## 10.1 Security
- Secure PIN hashing.
- JWT-based authentication.
- Authorization checks on protected resources.
- Input validation.
- SQL injection prevention.
- Secure environment variable management.
- HTTPS in production.
- Rate limiting and login protection.

The initial setup PIN must be changed before normal dashboard access. A default PIN must never become a permanent shared credential.

## 10.2 Performance
- Efficient database queries.
- Pagination for large transaction lists.
- Reusable frontend components.
- Optimized API responses.
- Responsive dashboard loading.

## 10.3 Usability
- Parent-friendly navigation.
- Clear labels.
- Readable typography.
- Large interactive buttons.
- Minimal typing where possible.
- Mobile responsiveness.
- Simple expense entry.

## 10.4 Reliability
- Input validation.
- Error handling.
- Database constraints.
- Automated tests.
- Backup and recovery planning.

## 10.5 Maintainability
- Modular architecture.
- Separation of concerns.
- Consistent coding standards.
- Reusable components.
- API documentation.
- Git-based version control.

---

# 11. Software Development Life Cycle

The project will follow a structured SDLC.

## Phase 1 – Project Initiation
- Project Charter.
- Project vision.
- Objectives.
- Scope.
- Stakeholder identification.
- Initial risk assessment.

## Phase 2 – Requirement Analysis
- Software Requirements Specification (SRS).
- Functional requirements.
- Non-functional requirements.
- Use case diagrams.
- User role and permission matrix.
- Business rules.
- Acceptance criteria.

## Phase 3 – System Design
- System architecture.
- Database ER diagram.
- Database schema.
- API specification.
- UI/UX wireframes.
- Design system.
- Security design.

## Phase 4 – Development
- Backend implementation.
- Frontend implementation.
- Database integration.
- Authentication and authorization.
- Module-by-module development.

## Phase 5 – Testing
- Unit testing.
- Integration testing.
- API testing.
- Database testing.
- Frontend testing.
- Security testing.
- User acceptance testing.

## Phase 6 – Deployment
- Production database configuration.
- Backend deployment.
- Frontend deployment.
- Environment configuration.
- CI/CD pipeline.
- Production verification.

## Phase 7 – Maintenance and Improvement
- Bug fixes.
- Monitoring.
- Performance improvements.
- Security updates.
- Feature enhancements.

---

# 12. DevOps Strategy

The project will follow professional DevOps practices.

## Version Control
- Git and GitHub.
- Feature branches.
- Meaningful commit messages.
- Pull request workflow where practical.

## Continuous Integration
- Automated linting.
- Automated tests.
- Build validation.
- Dependency checks.

## Continuous Deployment
- Deployment after successful validation.
- Separate development and production configuration.
- Environment-specific secrets.

## Containerization
- Docker for consistent backend execution and deployment.

## Monitoring
- Application logs.
- Error monitoring.
- API health checks.
- Database connectivity monitoring.

Advanced infrastructure such as Kubernetes will only be considered if future scale requires it.

---

# 13. Initial Project Milestones

| Milestone | Deliverable |
|---|---|
| M1 | Project Charter |
| M2 | Approved SRS |
| M3 | Use Case Diagram and Permission Matrix |
| M4 | Architecture and ER Diagram |
| M5 | Database Schema |
| M6 | API Specification |
| M7 | Authentication and Family Management |
| M8 | Expense Management MVP |
| M9 | Household and Education Modules |
| M10 | Budgets, Savings and Reports |
| M11 | Testing and Security Review |
| M12 | Deployment and CI/CD |
| M13 | Documentation and Release |

Milestones will be refined into tasks, estimates, and acceptance criteria during planning.

---

# 14. Key Risks and Mitigation

| Risk | Mitigation |
|---|---|
| Scope becoming too large | Deliver an MVP before advanced features |
| Sensitive financial data exposure | Enforce backend authorization and secure storage |
| Database design changes | Review business rules and ER model before implementation |
| Hosting free-tier limitations | Evaluate limits and have a deployment fallback |
| Incorrect financial calculations | Centralize calculations and test them |
| Data loss | Plan backup and recovery |
| Complex user experience | Validate screens with simple usability checks |
| AI producing inaccurate results | Use verified application data as the source of truth |

---

# 15. Initial MVP Definition

The first usable release should focus on a smaller set of essential capabilities.

## MVP Modules
1. Family Management.
2. PIN Authentication.
3. Personal Expenses.
4. Shared Family Expenses.
5. Basic Categories.
6. Monthly Dashboard.
7. Basic Reports.

## MVP Success Criteria
- A family can be created.
- Members can access their own accounts.
- Personal expense data remains private.
- Authorized members can record and view shared expenses.
- Users can add, edit, and view transactions.
- Monthly summaries show correct totals.
- Application can be deployed and accessed online.
- Critical workflows have automated tests.

Additional modules will be introduced incrementally.

---

# 16. Project Success Criteria

The project will be considered successful when:

- Core family financial workflows operate correctly.
- Personal and shared financial records are separated.
- Access control is enforced by the backend.
- Financial calculations are accurate.
- The application is responsive and accessible.
- Data is stored reliably in the cloud database.
- The application is deployed.
- CI/CD and automated testing are operational.
- Technical and user documentation is available.

---

# 17. Documentation Register

The following documents will form the project's documentation set.

| Document ID | Document Name | Purpose |
|---|---|---|
| FEH-DOC-000 | Project Charter | Establishes project foundation |
| FEH-DOC-001 | SRS | Defines detailed software requirements |
| FEH-DOC-002 | Use Case Specification | Defines actors and interactions |
| FEH-DOC-003 | Role and Permission Matrix | Defines access rules |
| FEH-DOC-004 | System Architecture Document | Defines system structure |
| FEH-DOC-005 | Database Design Document | Defines ER diagram and schema |
| FEH-DOC-006 | API Specification | Defines backend API contracts |
| FEH-DOC-007 | UI/UX Design Document | Defines screens and design system |
| FEH-DOC-008 | Test Plan | Defines testing strategy |
| FEH-DOC-009 | Deployment and DevOps Document | Defines CI/CD and hosting |
| FEH-DOC-010 | User Manual | Explains application usage |
| FEH-DOC-011 | Maintenance Document | Defines support and updates |

---

# 18. Project Governance and Approval

This document establishes the initial project foundation.

The scope, technical choices, and milestones may be revised after requirements analysis and technical validation.

Before implementation of each major module:
- Requirements must be reviewed.
- Business rules must be documented.
- Design must be reviewed.
- Acceptance criteria must be defined.
- Testing must be planned.

**Current Status:** Project initiated. Foundation documented. Detailed requirements and design are the next activities.

---

# 19. Next Official Deliverable

The next document is:

**FEH-DOC-001 – Software Requirements Specification (SRS)**

It will define each module in detail, including:
- Functional requirements with unique IDs.
- Business rules.
- Inputs and outputs.
- Validation rules.
- User permissions.
- Error scenarios.
- Acceptance criteria.

The SRS will be reviewed and approved before detailed system design begins.

---

**End of Document 0 – Family Expense Hub Project Charter & Foundation Document**

**Version:** 1.0 Draft  
**Project:** Family Expense Hub