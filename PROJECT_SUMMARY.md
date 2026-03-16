# Project Summary: FINARC

FINARC is a high-fidelity personal finance management ecosystem designed for sophisticated transaction tracking, capital allocation (budgeting), and long-term wealth objective visualization with a premium, kinetic interface.

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Premium Dark/Light modes)
- **API Client**: Axios
- **Visualization**: Recharts (Professional financial charts)
- **Icons**: Lucide React
- **State Management**: React Context API (`AuthContext`)

### Backend
- **Framework**: FastAPI (High-performance Python)
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy 2.0
- **Migrations**: Alembic
- **Validation**: Pydantic v2
- **Security**: JWT (HS256), Passlib (Bcrypt)
- **Server**: Uvicorn

---

## 🖥 Page-by-Page Feature Details

### 1. Login Page
**Goal**: Secure entry point for authenticated users.
- **Form Fields**:
  - `Email`: Registered email address.
  - `Password`: Secure hidden text input.
- **Representations**: Authenticates the user and initiates a session by storing a JWT in `localStorage`.

### 2. Signup (Registration) Page
**Goal**: Create a new user profile with industry-standard security and validation.
- **Form Fields**:
  - `First Name`: Required; allows alphabetic characters and spaces.
  - `Last Name`: Required; allows alphabetic characters and spaces.
  - `Preferred Name`: Optional nickname for personalized greeting.
  - `Email`: Required; validated email format.
  - `Mobile Number`: Required; exactly 10 digits.
  - `Password`: Required; must include uppercase, lowercase, number, and special character.
  - `Retype Password`: Matches against the primary password field.
- **Representations**: Validates all inputs client-side and server-side before persisting a new user record.

### 3. Dashboard
**Goal**: The central nervous system for financial monitoring.
- **Personalized Greeting**: Displays the user's name (Preferred or First Name).
- **Stat Cards**:
  - `Total Balance`: Represents the current net worth (`Total Income - Total Expenses`).
  - `Monthly Income`: Represents total earnings for the current trailing month.
  - `Monthly Expenses`: Represents total spending for the current trailing month.
  - `Savings Goal`: Represents progress (as a percentage) toward the primary savings target.
- **Visual Analytics**:
  - `Spending Trends`: A **Line Chart** representing the trajectory of spending over recent months.
  - `Category Breakdown`: A **Donut Chart** representing the distribution of expenses across different categories (Rent, Food, etc.).

### 4. Transactions Page
**Goal**: Detailed ledger of all financial activities.
- **Features**:
  - `Transaction Table`: Lists every entry with Name, Category, Date, Status, and Amount.
  - `Add Transaction Button`: Opens a modal to record an Expense, Deposit, or Transfer.
  - `Search Bar`: Real-time filtering of transactions by description.
  - `Filter Toggle`: Advanced filtering by category, type, or date range.
- **Representations**: Green amounts represent income (deposits); red amounts represent expenses. Icons indicate the type of movement (deposit, withdrawal, or transfer).

### 5. Accounts Page
**Goal**: Management of various funding sources (Banks, Wallets, etc.).
- **Features**:
  - `Account Cards`: Visual boxes showing Name, Account Type (Savings, Wallet, Credit), and Current Balance.
  - `New Account Button`: Allows adding more tracked accounts.
- **Representations**: Aggregates balances to contribute to the global "Total Balance" seen on the dashboard.

### 6. Budgets Page
**Goal**: Financial discipline through category-based spending limits.
- **Features**:
  - `Progress Bars`: Visual bars for each category showing `Spent Amount` vs `Budget Limit`.
  - `Alert System`: The bar and text turn **Red** when a user exceeds their set limit for a category.
- **Representations**: Helps users identify where they are overspending in real-time.

### 7. Savings Goals Page
**Goal**: Goal-oriented saving and tracking.
- **Features**:
  - `Goal Progress`: Progress bars for specific targets (e.g., Vacation, Emergency Fund).
  - `Target Date`: Displays the deadline for the goal.
  - `Completion Indicator`: A green checkmark appears when the `Current Amount` meets or exceeds the `Target Amount`.
- **Representations**: Gamifies saving by providing visual milestones.

### 8. Analytics Page
**Goal**: Deep-dive reporting and historical comparison.
- **Features**:
  - `Cash Flow Area Chart`: Represents the detailed flow of money over time, filling the area under the curve for better trend visibility.
  - `Spending per Category Bar Chart`: Horizontal bars comparing different spending categories.
  - `Income vs Expense Bar Chart`: Side-by-side comparison of total earnings vs spending.
- **Representations**: Identifies long-term financial habits and major expense drivers.

---

## 🗄 Core Database Schema

### `users` Table
- `id`: UUID (Primary Key).
- `email`: Indexed Unique String.
- `hashed_password`: Secure Bcrypt hash.
- `first_name` & `last_name`: Allows spaces for multi-word names.
- `preferred_name`: Nullable display name.
- `mobile_number`: Validated 10-digit string.

---

## 🔌 API Endpoints Summary

- **Auth**: `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/me`.
- **Analytics**: `/api/v1/analytics/summary`, `/api/v1/analytics/spending`, `/api/v1/analytics/categories`.
- **Entities**: Detailed CRUD for `/transactions`, `/accounts`, `/budgets`, and `/goals`.
