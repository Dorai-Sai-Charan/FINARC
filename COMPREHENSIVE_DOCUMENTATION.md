# FINARC: Premium Personal Finance & Fiscal Intelligence Documentation

## 1. Project Overview
**FINARC** is a high-fidelity, premium personal finance management platform designed for executive-level fiscal intelligence. It provides users with a comprehensive suite of tools to track liquidity, orchestrate asset management, and monitor wealth accumulation through advanced telemetry and kinetic visualizations.

### Core Capabilities
- **Fiscal Core (Dashboard)**: Real-time telemetry of net worth, income velocity, and spending dynamics.
- **Asset Orchestration**: Multi-account management with dynamic balance synchronization.
- **Ledger Operations**: High-density transaction tracking with advanced multi-format export capabilities.
- **Fiscal Governance**: Budgeting with deep-sector drilling and consumption alerts.
- **Wealth Objectives**: Milestone-based savings goals with kinetic progress mapping.
- **Intelligence Hub**: Proactive reminders and a kinetic financial calendar for date-aware activity tracking.

---

## 2. Complete Tech Stack

### Frontend
- **Next.js (App Router)**: Orchestrates the application structure, routing, and server-side rendering optimizations. Used for its robust routing system and performance.
- **TypeScript**: Provides static typing to ensure code integrity and reduce runtime regressions across a complex data-heavy interface.
- **Tailwind CSS**: Powers the "FINARC" design system, utilizing a utility-first approach for glassmorphism, kinetic animations, and responsive layouts.
- **Axios**: Handles asynchronous communication with the backend API, featuring interceptors for authentication and error management.
- **Recharts**: Provides high-fidelity, interactive data visualizations for fiscal telemetry.
- **Lucide React**: Supplies the iconography system for a consistent, professional aesthetic.
- **React Context API**: Manages global state for authentication and user sessions.

### Backend
- **FastAPI**: A high-performance, modern web framework for building APIs with Python. Chosen for its speed, automatic documentation (Swagger), and type-safety.
- **PostgreSQL**: The relational database engine used for durable, structured fiscal data storage.
- **SQLAlchemy (ORM)**: Translates Python models into database operations, providing a robust interface for complex queries.
- **Alembic**: Manages database migrations, ensuring schema versioning is synchronized across environments.
- **Pydantic**: Handles data validation and serialization for API requests and responses.
- **JWT (JSON Web Tokens)**: Securely manages user authentication through signed bearer tokens.
- **Passlib (Bcrypt)**: Implements industrial-strength password hashing for credential security.
- **Uvicorn**: An ASGI server implementation for lightning-fast backend execution.

---

## 3. System Architecture

FINARC follows a classic **Client-Server** architecture with specialized layers for data handling and intelligence.

### High-Level Layers
1. **Frontend Layer (Next.js)**: Responsible for the presentation, state management, and orchestration of user interactions.
2. **API Layer (FastAPI Routes)**: Defines the interface for the frontend, handling request validation and routing to business logic.
3. **Business Logic Layer (CRUD & Services)**: Processes fiscal operations, including balance updates, analytics aggregation, and report generation.
4. **Database Layer (PostgreSQL)**: The persistent storage for all user, transaction, and configuration data.

### Request & Data Flow
User Action (e.g., Add Transaction) → **Frontend Component** (State update) → **Axios Call** (Bearer JWT included) → **FastAPI Route** (Validation) → **CRUD Method** (Balance/Budget/Goal updates in DB) → **Response** → **UI Sync**.

---

## 4. Project Folder Structure

### Frontend Structure (`frontend/src/`)
- `app/`: Contains the Next.js App Router folders (pages, layouts, globals.css).
- `components/`: Reusable UI modules (Modals, Charts, Sidebar, Header).
- `context/`: Global state management logic (AuthContext).
- `lib/`: Utility libraries and the Axios API client (`api.ts`).

### Backend Structure (`app/`)
- `api/routes/`: Functional endpoints grouped by sector (Auth, Analytics, Transactions).
- `models/`: SQLAlchemy database definitions (`base.py`).
- `schemas/`: Pydantic models for request/response validation.
- `crud/`: Low-level database operations and side-effect logic (e.g., updating balances).
- `services/`: Complex business logic (Analytics aggregation, Reporting logic).
- `core/`: Global configurations, security defaults, and environment settings.
- `database/`: Session management and engine initialization.

---

## 5. Database Schema

| Table | Purpose | Key Relationships |
| :--- | :--- | :--- |
| **Users** | Core identity storage. | Owner of all other entities. |
| **Accounts** | Liquid asset containers (Savings, Credit, etc.). | Belongs to User. |
| **Transactions** | Fundamental fiscal record. | Linked to User, Account (Sender/Receiver), Category, and Goal. |
| **Categories** | Classification for spending sectors. | Belongs to User (Default seeding available). |
| **Budgets** | Consumption threshold tracking. | Linked to User and Category. |
| **Goals** | Wealth accumulation targets. | Belongs to User. |
| **Insights** | System-generated reminders and alerts. | Belongs to User. |
| **AuditLogs** | Security telemetry for system actions. | Linked to User. |

---

## 6. Authentication System
FINARC utilizes a **Stateless JWT Authentication** strategy.

1. **Registration**: User data is validated; passwords are hashed via Bcrypt before storage.
2. **Login**: Credentials are verified; a signed JWT is issued containing the user UUID (`sub`).
3. **Storage**: The JWT is stored in the browser's `localStorage`.
4. **Authorization**: Axios interceptors inject the `Authorization: Bearer <token>` header into every request.
5. **Session Guard**: Frontend protected routes redirect unauthenticated users to `/login`.

---

## 7. API Endpoints (V1)

### Authentication
- `POST /auth/register`: Create a new identity.
- `POST /auth/login`: Authenticate and receive a JWT.
- `GET /auth/me`: Retrieve current user profile.

### Fiscal Assets
- `GET /accounts`: List all user accounts.
- `POST /accounts`: Initialize a new account.
- `PUT /accounts/{id}`: Update account metadata.

### Ledger Operations
- `GET /transactions`: Retrieve ledger with advanced filters (search, status, date).
- `POST /transactions`: Record a new transaction (updates balances).
- `DELETE /transactions/{id}`: Revert transaction effects and delete.

### Analytics & Intelligence
- `GET /analytics/summary`: High-level metrics for the dashboard.
- `GET /analytics/monthly-spending`: Time-series data for spending charts.
- `GET /analytics/category-breakdown`: Sector allocation data.

### Reminders & Notifications
- `GET /notifications`: List active insights and alerts.
- `PUT /notifications/{id}/read`: Mark insight as addressed.

---

## 8. Business Logic Orchestration

### Transaction Side-Effects
When a transaction is created:
1. **Balance Sync**: The `sender_account` is decremented and/or `receiver_account` is incremented.
2. **Budget Drill-down**: If the transaction is a withdrawal linked to a category, the current monthly budget for that category is updated.
3. **Goal Progress**: If linked to a goal, the current contribution amount is synchronized.

### Analytics Aggregation
The `AnalyticsService` performs real-time SQL aggregations using `func.sum` and `func.date_trunc` to generate dynamic telemetry without storing redundant summary data.

---

## 9. Page-by-Page Feature Matrix

- **Dashboard**: Features the "Intelligence Hub" with a kinetic calendar, real-time reminders, and summary telemetry. Includes the "Execute Report" modal.
- **Transactions Page**: A high-density ledger with real-time search, multi-format status filtering, and **Export to CSV/Excel/PDF/JSON** capabilities.
- **Budgets Page**: Provides a visual consumption map. Features **Detail Drilling** to show exactly which transactions contributed to a budget.
- **Accounts Page**: Wallet-style management of liquid assets.
- **Analytics Page**: Deep-dive visualizations focusing on income velocity vs. spending concentration.

---

## 10. Security & Stability
- **Secure ID Management**: Uses UUIDs for all primary keys to prevent ID enumeration.
- **Protected Routes**: Middleware verifies JWT validity on every backend request.
- **Data Integrity**: Database transactions ensure that balance updates and ledger records are atomic.
- **CORS Configuration**: Restricts API access to authorized frontend origins.

---

## 11. Deployment Overview
FINARC is fully **containerized** using Docker.
- `docker-compose.yml`: Orchestrates the PostgreSQL database, Frontend service, and Backend API.
- **Environment Management**: Configuration is driven by a `.env` file (Database credentials, Secret Keys).
- **Frontend Build**: Optimized via Next.js construction pipeline for production-grade performance.
