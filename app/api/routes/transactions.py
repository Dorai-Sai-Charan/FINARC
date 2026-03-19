from typing import Any, List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID

from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.transaction.Transaction])
def read_transactions(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = None,
    status: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    category_id: Optional[UUID] = None,
    account_id: Optional[UUID] = None,
    type: Optional[str] = None,
    tags: Optional[str] = None,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Retrieve transactions with advanced filtering.
    """
    transactions = crud.transaction.get_multi_by_user(
        db, 
        user_id=current_user.id, 
        skip=skip, 
        limit=limit,
        search=search,
        status=status,
        start_date=start_date,
        end_date=end_date,
        category_id=category_id,
        account_id=account_id,
        type=type,
        tags=tags
    )
    return transactions

@router.post("/import")
async def import_statement(
    *,
    db: Session = Depends(deps.get_db),
    file: bytes = Depends(deps.get_file_content), # Custom dep or similar
    file_type: str = "csv",
    account_id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Import transactions from a CSV or Excel statement.
    """
    from app.services.statement_import_service import statement_import_service
    # Verify account exists
    account = crud.account.get(db, id=account_id)
    if not account or account.user_id != current_user.id:
        raise HTTPException(status_code=400, detail="Invalid account")

    transactions_data = statement_import_service.parse_statement(file, file_type)
    imported_transactions = []
    for data in transactions_data:
        # Map to TransactionCreate
        trans_in = schemas.transaction.TransactionCreate(
            **data,
            sender_account_id=account_id if data["type"] == models.base.TransactionType.WITHDRAW else None,
            receiver_account_id=account_id if data["type"] == models.base.TransactionType.DEPOSIT else None
        )
        trans = crud.transaction.create(db, obj_in=trans_in, user_id=current_user.id)
        imported_transactions.append(trans)
        
    return {"status": "success", "count": len(imported_transactions)}

@router.post("/", response_model=schemas.transaction.Transaction)
def create_transaction(
    *,
    db: Session = Depends(deps.get_db),
    transaction_in: schemas.transaction.TransactionCreate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Create new transaction and update account balances.
    """
    # Verify sender/receiver accounts belong to the user
    if transaction_in.sender_account_id:
        account = crud.account.get(db, id=transaction_in.sender_account_id)
        if not account or account.user_id != current_user.id:
            raise HTTPException(status_code=400, detail="Invalid sender account")
    
    if transaction_in.receiver_account_id:
        account = crud.account.get(db, id=transaction_in.receiver_account_id)
        if not account or account.user_id != current_user.id:
            raise HTTPException(status_code=400, detail="Invalid receiver account")

    # Smart Categorization: Suggest category if not provided
    if not transaction_in.category_id and transaction_in.description:
        from app.utils.categorization import suggest_category
        suggested_cat = suggest_category(transaction_in.description, db, current_user.id)
        if suggested_cat:
            transaction_in.category_id = suggested_cat.id

    transaction = crud.transaction.create(db, obj_in=transaction_in, user_id=current_user.id)
    return transaction

@router.put("/{id}", response_model=schemas.transaction.Transaction)
def update_transaction(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    transaction_in: schemas.transaction.TransactionUpdate,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Update a transaction.
    """
    transaction = crud.transaction.get(db, id=id)
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    # Verify ownership (standard check)
    if transaction.user_id != current_user.id:
         raise HTTPException(status_code=400, detail="Not enough permissions")
    
    transaction = crud.transaction.update(db, db_obj=transaction, obj_in=transaction_in)
    return transaction

@router.delete("/{id}", response_model=schemas.transaction.Transaction)
def delete_transaction(
    *,
    db: Session = Depends(deps.get_db),
    id: UUID,
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Delete a transaction.
    """
    transaction = crud.transaction.get(db, id=id)
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    if transaction.user_id != current_user.id:
         raise HTTPException(status_code=400, detail="Not enough permissions")
    
    transaction = crud.transaction.remove(db, id=id)
    return transaction
