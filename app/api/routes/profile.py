from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=schemas.profile.ProfileOverview)
def get_profile_overview(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get profile overview with stats.
    """
    accounts = crud.account.get_multi_by_owner(db, user_id=current_user.id)
    total_balance = sum(acc.balance for acc in accounts)
    
    transactions = crud.transaction.get_multi_by_user(db, user_id=current_user.id, limit=1000)
    total_transactions = len(transactions)
    
    # Simple monthly stats (current month)
    from datetime import datetime
    now = datetime.now()
    monthly_transactions = [t for t in transactions if t.created_at.month == now.month and t.created_at.year == now.year]
    
    monthly_income = sum(t.amount for t in monthly_transactions if t.type == "DEPOSIT") or 0.0
    monthly_expense = sum(t.amount for t in monthly_transactions if t.type == "WITHDRAW") or 0.0
    
    return {
        "user": current_user,
        "total_balance": float(total_balance) if total_balance is not None else 0.0,
        "total_transactions": total_transactions,
        "monthly_income": float(monthly_income),
        "monthly_expense": float(monthly_expense)
    }
