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

analytics = AnalyticsService()
