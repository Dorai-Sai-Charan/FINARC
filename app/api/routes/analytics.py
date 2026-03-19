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

@router.get("/health-score", response_model=Dict[str, Any])
def read_health_score(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return analytics.get_health_score(db, user_id=current_user.id)

@router.get("/net-worth-curve", response_model=List[Dict[str, Any]])
def read_net_worth_curve(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return analytics.get_net_worth_curve(db, user_id=current_user.id)

@router.get("/daily-heatmap", response_model=List[Dict[str, Any]])
def read_daily_heatmap(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return analytics.get_daily_heatmap(db, user_id=current_user.id)

@router.get("/comparison", response_model=Dict[str, Any])
def read_comparison(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return analytics.get_spending_comparison(db, user_id=current_user.id)

@router.get("/goal-simulation", response_model=Dict[str, Any])
def simulate_goal(
    target_amount: float,
    monthly_contribution: float,
    current_amount: float = 0,
) -> Any:
    from app.services.goal_simulation import goal_simulation
    return goal_simulation.simulate_goal_reach(target_amount, current_amount, monthly_contribution)
