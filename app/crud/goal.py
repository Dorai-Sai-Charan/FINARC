from typing import List, Optional
from sqlalchemy.orm import Session
from uuid import UUID
from app.models.base import Goal
from app.schemas.finance import GoalCreate, GoalUpdate

class CRUDGoal():
    def get(self, db: Session, id: UUID) -> Optional[Goal]:
        return db.query(Goal).filter(Goal.id == id).first()

    def get_multi_by_user(
        self, db: Session, *, user_id: UUID, skip: int = 0, limit: int = 100
    ) -> List[Goal]:
        return (
            db.query(Goal)
            .filter(Goal.user_id == user_id)
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create_with_user(
        self, db: Session, *, obj_in: GoalCreate, user_id: UUID
    ) -> Goal:
        db_obj = Goal(
            **obj_in.model_dump(),
            user_id=user_id,
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def update(
        self, db: Session, *, db_obj: Goal, obj_in: GoalUpdate
    ) -> Goal:
        update_data = obj_in.model_dump(exclude_unset=True)
        for field in update_data:
            setattr(db_obj, field, update_data[field])
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def remove(self, db: Session, *, id: UUID) -> Goal:
        obj = db.query(Goal).get(id)
        db.delete(obj)
        db.commit()
        return obj

goal = CRUDGoal()
