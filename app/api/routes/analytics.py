from typing import Any, List, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import models, schemas, crud
from app.api import deps
from app.services.analytics import analytics

router = APIRouter()

@router.get("/monthly-spending", response_model=List[Dict[str, Any]])
def read_monthly_spending(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return analytics.get_monthly_spending(db, user_id=current_user.id)

@router.get("/category-breakdown", response_model=List[Dict[str, Any]])
def read_category_breakdown(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return analytics.get_category_breakdown(db, user_id=current_user.id)

@router.get("/income-expense", response_model=Dict[str, Any])
def read_income_expense(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return analytics.get_income_vs_expense(db, user_id=current_user.id)

@router.get("/summary", response_model=Dict[str, Any])
def read_summary(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    # Lazy seed for existing users who might have empty data
    if not crud.category.get_multi_by_user(db, user_id=current_user.id, limit=1):
        crud.category.seed_defaults(db, user_id=current_user.id)
    if not crud.account.get_multi_by_owner(db, user_id=current_user.id, limit=1):
        crud.account.seed_defaults(db, user_id=current_user.id)
        
    return analytics.get_detailed_summary(db, user_id=current_user.id)
