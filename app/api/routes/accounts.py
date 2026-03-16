from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.account.Account])
def read_accounts(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Retrieve accounts.
    """
    # Lazy seed default account if empty
    if not crud.account.get_multi_by_owner(db, user_id=current_user.id, limit=1):
        crud.account.seed_defaults(db, user_id=current_user.id)
        
    accounts = crud.account.get_multi_by_owner(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return accounts

@router.post("/", response_model=schemas.account.Account)
def create_account(
    *,
    db: Session = Depends(deps.get_db),
    account_in: schemas.account.AccountCreate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Create new account.
    """
    account = crud.account.create_with_owner(
        db, obj_in=account_in, user_id=current_user.id
    )
    return account

@router.get("/{id}", response_model=schemas.account.Account)
def read_account(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get account by ID.
    """
    account = crud.account.get(db, id=id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    if account.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    return account

@router.put("/{id}", response_model=schemas.account.Account)
def update_account(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    account_in: schemas.account.AccountUpdate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Update an account.
    """
    account = crud.account.get(db, id=id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    if account.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    account = crud.account.update(db, db_obj=account, obj_in=account_in)
    return account

@router.delete("/{id}", response_model=schemas.account.Account)
def delete_account(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete an account.
    """
    account = crud.account.get(db, id=id)
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    if account.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Not enough permissions")
    account = crud.account.remove(db, id=id)
    return account
