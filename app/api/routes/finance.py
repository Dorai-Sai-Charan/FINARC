from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import crud, models, schemas
from app.api import deps

router = APIRouter()

# Budgets
@router.get("/budgets", response_model=List[schemas.finance.Budget])
def read_budgets(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return crud.budget.get_multi_by_user(db, user_id=current_user.id, skip=skip, limit=limit)

@router.post("/budgets", response_model=schemas.finance.Budget)
def create_budget(
    *,
    db: Session = Depends(deps.get_db),
    budget_in: schemas.finance.BudgetCreate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return crud.budget.create_with_user(db, obj_in=budget_in, user_id=current_user.id)

@router.put("/budgets/{id}", response_model=schemas.finance.Budget)
def update_budget(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    budget_in: schemas.finance.BudgetUpdate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    budget = crud.budget.get(db, id=id)
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    if budget.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return crud.budget.update(db, db_obj=budget, obj_in=budget_in)

@router.delete("/budgets/{id}", response_model=schemas.finance.Budget)
def delete_budget(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    budget = crud.budget.get(db, id=id)
    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")
    if budget.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return crud.budget.remove(db, id=id)

# Goals
@router.get("/goals", response_model=List[schemas.finance.Goal])
def read_goals(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return crud.goal.get_multi_by_user(db, user_id=current_user.id, skip=skip, limit=limit)

@router.post("/goals", response_model=schemas.finance.Goal)
def create_goal(
    *,
    db: Session = Depends(deps.get_db),
    goal_in: schemas.finance.GoalCreate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return crud.goal.create_with_user(db, obj_in=goal_in, user_id=current_user.id)

@router.put("/goals/{id}", response_model=schemas.finance.Goal)
def update_goal(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    goal_in: schemas.finance.GoalUpdate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    goal = crud.goal.get(db, id=id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return crud.goal.update(db, db_obj=goal, obj_in=goal_in)

@router.delete("/goals/{id}", response_model=schemas.finance.Goal)
def delete_goal(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    goal = crud.goal.get(db, id=id)
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    if goal.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return crud.goal.remove(db, id=id)

# Categories
@router.get("/categories", response_model=List[schemas.finance.Category])
def read_categories(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    # Lazy seed categories if empty
    if not crud.category.get_multi_by_user(db, user_id=current_user.id, limit=1):
        crud.category.seed_defaults(db, user_id=current_user.id)
        
    return crud.category.get_multi_by_user(db, user_id=current_user.id, skip=skip, limit=limit)

@router.post("/categories", response_model=schemas.finance.Category)
def create_category(
    *,
    db: Session = Depends(deps.get_db),
    category_in: schemas.finance.CategoryCreate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return crud.category.create_with_user(db, obj_in=category_in, user_id=current_user.id)
