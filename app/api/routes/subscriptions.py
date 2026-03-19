from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import crud, models, schemas
from app.api import deps
from app.models.base import Subscription

router = APIRouter()

@router.get("/", response_model=List[schemas.subscription.Subscription])
def read_subscriptions(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return db.query(Subscription).filter(Subscription.user_id == current_user.id).all()

@router.post("/", response_model=schemas.subscription.Subscription)
def create_subscription(
    *,
    db: Session = Depends(deps.get_db),
    subscription_in: schemas.subscription.SubscriptionCreate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    db_obj = Subscription(
        **subscription_in.model_dump(),
        user_id=current_user.id
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.delete("/{id}")
def delete_subscription(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    subscription = db.query(Subscription).filter(Subscription.id == id, Subscription.user_id == current_user.id).first()
    if not subscription:
        raise HTTPException(status_code=404, detail="Subscription not found")
    db.delete(subscription)
    db.commit()
    return {"status": "success"}
