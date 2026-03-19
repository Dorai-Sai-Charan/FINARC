from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=schemas.search.SearchResults)
def search(
    db: Session = Depends(deps.get_db),
    q: str = "",
    current_user: models.base.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Global search across transactions, accounts, and categories.
    """
    transactions = crud.transaction.get_multi_by_user(db, user_id=current_user.id, search=q, limit=10)
    accounts = crud.account.get_multi_by_owner(db, user_id=current_user.id, search=q, limit=10)
    categories = crud.category.get_multi_by_user(db, user_id=current_user.id, search=q, limit=10)
    
    return {
        "transactions": transactions,
        "accounts": accounts,
        "categories": categories
    }
