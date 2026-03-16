# 🚀 Simplified Project Startup Guide

This guide provides the streamlined steps to start the **Personal Finance Tracker** locally with minimal complexity.

---

## 🛠 Prerequisites
1. **Node.js**: Version 20+ (Check with `node -v`)
2. **Python**: Version 3.10+
3. **PostgreSQL**: Installed and running (using pgAdmin or terminal).

---

## 💻 Step-by-Step Start

### **1. Database Configuration**
1.  **Create DB**: Open pgAdmin and create a database named `expense_tracker`.
2.  **Environment**: Open the [.env](file:///home/madisetty/Documents/Dorai/ExpenseTracker/.env) file and update your `POSTGRES_PASSWORD` with your actual pgAdmin password.

### **2. Backend (FastAPI)**
Run these commands from the project root:
```bash
# 1. Activate Virtual Environment
source venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create database tables
alembic upgrade head

# 4. Start the API
uvicorn app.main:app --reload
```
> **API is live at**: [http://localhost:8000/docs](http://localhost:8000/docs)

### **3. Frontend (Next.js)**
Open a **new terminal tab** and run:
```bash
cd frontend

# 1. Install packages
npm install

# 2. Start the dashboard
npm run dev
```
> **Web App is live at**: [http://localhost:3000](http://localhost:3000)

---

## 🔍 Troubleshooting

**Q: "next: not found" error?**
A: Run `npm install` again inside the `frontend` folder.

**Q: "Name or service not known" in database?**
A: Ensure your password in `.env` is correct. If it has special characters (like `@`), don't worry—the project is already configured to handle them.
