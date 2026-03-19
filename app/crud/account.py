from typing import List, Optional
from sqlalchemy.orm import Session
from uuid import UUID
from app.models.base import Account
from app.schemas.account import AccountCreate, AccountUpdate

class CRUDAccount():
    def get(self, db: Session, id: UUID) -> Optional[Account]:
        return db.query(Account).filter(Account.id == id).first()

    def get_multi_by_owner(
        self, db: Session, *, user_id: UUID, skip: int = 0, limit: int = 100, search: Optional[str] = None
    ) -> List[Account]:
        query = db.query(Account).filter(Account.user_id == user_id)
        if search:
            query = query.filter(Account.name.ilike(f"%{search}%"))
        return (
            query
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create_with_owner(
        self, db: Session, *, obj_in: AccountCreate, user_id: UUID
    ) -> Account:
        db_obj = Account(
            **obj_in.model_dump(),
            user_id=user_id,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self, db: Session, *, db_obj: Account, obj_in: AccountUpdate
    ) -> Account:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, *, id: UUID) -> Account:
        obj = db.query(Account).get(id)
        if obj:
            db.delete(obj)
            db.commit()
        return obj

    def seed_defaults(self, db: Session, *, user_id: UUID) -> None:
        db_obj = Account(
            name="Main Wallet",
            balance=0.0,
            account_type="WALLET",
            user_id=user_id
        )
        db.add(db_obj)
        db.commit()

account = CRUDAccount()
