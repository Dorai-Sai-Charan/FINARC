from typing import List, Optional
from sqlalchemy.orm import Session
from uuid import UUID
from app.models.base import Budget
from app.schemas.finance import BudgetCreate, BudgetUpdate

class CRUDBudget():
    def get(self, db: Session, id: UUID) -> Optional[Budget]:
        return db.query(Budget).filter(Budget.id == id).first()

    def get_multi_by_user(
        self, db: Session, *, user_id: UUID, skip: int = 0, limit: int = 100
    ) -> List[Budget]:
        return (
            db.query(Budget)
            .filter(Budget.user_id == user_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create_with_user(
        self, db: Session, *, obj_in: BudgetCreate, user_id: UUID
    ) -> Budget:
        from datetime import datetime
        now = datetime.now()
        data = obj_in.model_dump()
        if data.get("month") is None:
            data["month"] = now.month
        if data.get("year") is None:
            data["year"] = now.year

        db_obj = Budget(
            **data,
            user_id=user_id,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self, db: Session, *, db_obj: Budget, obj_in: BudgetUpdate
    ) -> Budget:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, *, id: UUID) -> Budget:
        obj = db.query(Budget).get(id)
        db.delete(obj)
        db.commit()
        return obj

budget = CRUDBudget()
