from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import crud, models, schemas
from app.api import deps
from app.models.base import SIPInvestment

router = APIRouter()

@router.get("/", response_model=List[schemas.sip_investment.SIPInvestment])
def read_sip_investments(
    db: Session = Depends(deps.get_db),
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    return db.query(SIPInvestment).filter(SIPInvestment.user_id == current_user.id).all()

@router.post("/", response_model=schemas.sip_investment.SIPInvestment)
def create_sip_investment(
    *,
    db: Session = Depends(deps.get_db),
    sip_in: schemas.sip_investment.SIPInvestmentCreate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    db_obj = SIPInvestment(
        **sip_in.model_dump(),
        user_id=current_user.id
    )
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@router.delete("/{id}")
def delete_sip_investment(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    sip = db.query(SIPInvestment).filter(SIPInvestment.id == id, SIPInvestment.user_id == current_user.id).first()
    if not sip:
        raise HTTPException(status_code=404, detail="SIP Investment not found")
    db.delete(sip)
    db.commit()
    return {"status": "success"}
