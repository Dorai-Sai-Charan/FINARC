from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from uuid import UUID
from datetime import datetime
from app.models.base import Transaction, Account, Category, TransactionType

class AnalyticsService:
    def get_monthly_spending(self, db: Session, user_id: UUID) -> List[Dict[str, Any]]:
        # Aggregate spending by month
        results = (
            db.query(
                func.date_trunc('month', Transaction.created_at).label('month'),
                func.sum(Transaction.amount).label('total_amount')
            )
            .join(Account, Transaction.sender_account_id == Account.id)
            .filter(Account.user_id == user_id)
            .filter(Transaction.type == TransactionType.WITHDRAW)
            .group_by('month')
            .order_by('month')
            .all()
        )
        return [{"month": r.month, "amount": float(r.total_amount)} for r in results]

    def get_category_breakdown(self, db: Session, user_id: UUID) -> List[Dict[str, Any]]:
        # Aggregate spending by category
        results = (
            db.query(
                Category.name.label('category'),
                func.sum(Transaction.amount).label('total_amount')
            )
            .join(Transaction, Category.id == Transaction.category_id)
            .join(Account, Transaction.sender_account_id == Account.id)
            .filter(Account.user_id == user_id)
            .filter(Transaction.type == TransactionType.WITHDRAW)
            .group_by(Category.name)
            .all()
        )
        return [{"category": r.category, "amount": float(r.total_amount)} for r in results]

    def get_income_vs_expense(self, db: Session, user_id: UUID) -> Dict[str, Any]:
        income = (
            db.query(func.sum(Transaction.amount))
            .filter(Transaction.user_id == user_id)
            .filter(Transaction.type == TransactionType.DEPOSIT)
            .scalar() or 0
        )
        expense = (
            db.query(func.sum(Transaction.amount))
            .filter(Transaction.user_id == user_id)
            .filter(Transaction.type == TransactionType.WITHDRAW)
            .scalar() or 0
        )
        return {"income": float(income), "expense": float(expense)}

    def get_detailed_summary(self, db: Session, user_id: UUID) -> Dict[str, Any]:
        from app.models.base import Goal, Account
        from datetime import datetime
        now = datetime.now()
        
        # 1. Total Balance
        total_balance = db.query(func.sum(Account.balance)).filter(Account.user_id == user_id).scalar() or 0
        
        # 2. Monthly Income
        monthly_income = (
            db.query(func.sum(Transaction.amount))
            .filter(Transaction.user_id == user_id)
            .filter(Transaction.type == TransactionType.DEPOSIT)
            .filter(func.extract('month', Transaction.created_at) == now.month)
            .filter(func.extract('year', Transaction.created_at) == now.year)
            .scalar() or 0
        )
        
        # 3. Monthly Expenses
        monthly_expense = (
            db.query(func.sum(Transaction.amount))
            .filter(Transaction.user_id == user_id)
            .filter(Transaction.type == TransactionType.WITHDRAW)
            .filter(func.extract('month', Transaction.created_at) == now.month)
            .filter(func.extract('year', Transaction.created_at) == now.year)
            .scalar() or 0
        )
        
        # 4. Savings Progress (Average percentage)
        goals = db.query(Goal).filter(Goal.user_id == user_id).all()
        savings_progress = 0
        if goals:
            total_perc = sum([(float(g.current_amount) / float(g.target_amount) * 100) if g.target_amount > 0 else 100 for g in goals])
            savings_progress = total_perc / len(goals)

        return {
            "total_balance": float(total_balance),
            "monthly_income": float(monthly_income),
            "monthly_expense": float(monthly_expense),
            "savings_progress": round(savings_progress, 2)
        }

    def get_health_score(self, db: Session, user_id: UUID) -> Dict[str, Any]:
        from app.models.base import Budget, Goal
        summary = self.get_detailed_summary(db, user_id)
        income = summary["monthly_income"]
        expense = summary["monthly_expense"]
        
        # 1. Savings Rate (30 points)
        savings_rate = (income - expense) / income if income > 0 else 0
        sr_score = min(max(savings_rate, 0), 1.0) * 30
        
        # 2. Budget Adherence (25 points)
        budgets = db.query(Budget).filter(Budget.user_id == user_id).all()
        ba_score = 0
        if budgets:
            adherence = []
            for b in budgets:
                ratio = float(b.current_spent) / float(b.amount) if b.amount > 0 else 1
                adherence.append(max(0, 1.0 - ratio))
            ba_score = (sum(adherence) / len(adherence)) * 25
        else:
            ba_score = 25 # Perfect score if no budgets exceeded (or no budgets set)
            
        # 3. Goal Progress (25 points)
        gp_score = (summary["savings_progress"] / 100.0) * 25
        
        # 4. Expense Ratio (20 points)
        # We'll treat lower expense ratio as better
        er_score = (1.0 - (expense / income) if income > 0 else 0) * 20
        er_score = max(0, er_score)
        
        total_score = sr_score + ba_score + gp_score + er_score
        
        return {
            "score": round(total_score),
            "breakdown": {
                "savings_rate": round(sr_score, 1),
                "budget_adherence": round(ba_score, 1),
                "goal_progress": round(gp_score, 1),
                "expense_ratio": round(er_score, 1)
            }
        }

    def get_net_worth_curve(self, db: Session, user_id: UUID) -> List[Dict[str, Any]]:
        # Historical balance by day/month
        # For simplicity, we aggregate net transactions over time
        from sqlalchemy import case
        results = (
            db.query(
                func.date_trunc('day', Transaction.created_at).label('day'),
                func.sum(
                    case(
                        (Transaction.type == TransactionType.DEPOSIT, Transaction.amount),
                        else_=-Transaction.amount
                    )
                ).label('net_change')
            )
            .filter(Transaction.user_id == user_id)
            .group_by('day')
            .order_by('day')
            .all()
        )
        
        curve = []
        running_total = 0
        for r in results:
            running_total += float(r.net_change)
            curve.append({
                "date": r.day.isoformat(),
                "balance": running_total
            })
        return curve

    def get_daily_heatmap(self, db: Session, user_id: UUID) -> List[Dict[str, Any]]:
        results = (
            db.query(
                func.date_trunc('day', Transaction.created_at).label('day'),
                func.sum(Transaction.amount).label('total_spent')
            )
            .filter(Transaction.user_id == user_id)
            .filter(Transaction.type == TransactionType.WITHDRAW)
            .group_by('day')
            .order_by('day')
            .all()
        )
        return [{"date": r.day.date().isoformat(), "amount": float(r.total_spent)} for r in results]

    def get_spending_comparison(self, db: Session, user_id: UUID) -> Dict[str, Any]:
        # This Month vs Last Month
        from datetime import datetime, timedelta
        now = datetime.now()
        last_month = now.replace(day=1) - timedelta(days=1)
        
        this_month_spent = (
            db.query(func.sum(Transaction.amount))
            .filter(Transaction.user_id == user_id)
            .filter(Transaction.type == TransactionType.WITHDRAW)
            .filter(func.extract('month', Transaction.created_at) == now.month)
            .filter(func.extract('year', Transaction.created_at) == now.year)
            .scalar() or 0
        )
        
        last_month_spent = (
            db.query(func.sum(Transaction.amount))
            .filter(Transaction.user_id == user_id)
            .filter(Transaction.type == TransactionType.WITHDRAW)
            .filter(func.extract('month', Transaction.created_at) == last_month.month)
            .filter(func.extract('year', Transaction.created_at) == last_month.year)
            .scalar() or 0
        )
        
        return {
            "this_month": float(this_month_spent),
            "last_month": float(last_month_spent),
            "difference": float(this_month_spent - last_month_spent),
            "percentage": ((float(this_month_spent) / float(last_month_spent) - 1) * 100) if last_month_spent > 0 else 0
        }

analytics = AnalyticsService()
