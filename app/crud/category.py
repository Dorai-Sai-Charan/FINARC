from typing import List, Optional, Any
from sqlalchemy.orm import Session
from uuid import UUID
from app.models.base import Category
from app.schemas.finance import CategoryCreate, CategoryUpdate # Need to check if these exist

class CRUDCategory():
    def get(self, db: Session, id: UUID) -> Optional[Category]:
        return db.query(Category).filter(Category.id == id).first()

    def get_multi_by_user(
        self, db: Session, *, user_id: UUID, skip: int = 0, limit: int = 100, search: Optional[str] = None
    ) -> List[Category]:
        query = db.query(Category).filter(Category.user_id == user_id)
        if search:
            query = query.filter(Category.name.ilike(f"%{search}%"))
        return (
            query
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create_with_user(
        self, db: Session, *, obj_in: Any, user_id: UUID
    ) -> Category:
        db_obj = Category(
            **obj_in.model_dump(),
            user_id=user_id,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def seed_defaults(self, db: Session, *, user_id: UUID) -> None:
        defaults = [
            "Food & Dining",
            "Housing & Rent",
            "Transportation",
            "Entertainment",
            "Utilities",
            "Healthcare",
            "Personal Care",
            "Education",
            "Shopping",
            "Salary & Income",
            "Investments",
            "Others"
        ]
        for name in defaults:
            db_obj = Category(name=name, user_id=user_id)
            db.add(db_obj)
        db.commit()

category = CRUDCategory()
