from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.common.Insight])
def read_insights(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Retrieve insights/reminders for the user.
    """
    return crud.insight.get_multi_by_user(db, user_id=current_user.id, skip=skip, limit=limit)

@router.post("/", response_model=schemas.common.Insight)
def create_insight(
    *,
    db: Session = Depends(deps.get_db),
    insight_in: schemas.common.InsightBase,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Create a new reminder/insight.
    """
    return crud.insight.create_with_user(db, obj_in=insight_in, user_id=current_user.id)

@router.put("/{id}/read", response_model=schemas.common.Insight)
def mark_insight_as_read(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Mark an insight as read.
    """
    insight = crud.insight.get(db, id=id)
    if not insight:
        raise HTTPException(status_code=404, detail="Insight not found")
    if insight.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return crud.insight.mark_as_read(db, db_obj=insight)

@router.delete("/{id}", response_model=schemas.common.Insight)
def delete_insight(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete an insight.
    """
    insight = crud.insight.get(db, id=id)
    if not insight:
        raise HTTPException(status_code=404, detail="Insight not found")
    if insight.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return crud.insight.remove(db, id=id)
