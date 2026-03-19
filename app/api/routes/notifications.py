from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.common.Insight])
def read_notifications(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Retrieve user notifications.
    """
    notifications = crud.insight.get_multi_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return notifications

@router.put("/{id}/read", response_model=schemas.common.Insight)
def mark_notification_read(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Mark a notification as read.
    """
    notification = crud.insight.get(db, id=id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    if notification.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    notification = crud.insight.mark_as_read(db, db_obj=notification)
    return notification

@router.delete("/{id}", response_model=schemas.common.Insight)
def delete_notification(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete a notification.
    """
    notification = crud.insight.get(db, id=id)
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")
    if notification.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    
    notification = crud.insight.remove(db, id=id)
    return notification
