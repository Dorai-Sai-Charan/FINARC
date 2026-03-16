from typing import List, Optional
from sqlalchemy.orm import Session
from uuid import UUID
from app.models.base import Insight
from app.schemas.common import InsightBase

class CRUDInsight():
    def get(self, db: Session, id: UUID) -> Optional[Insight]:
        return db.query(Insight).filter(Insight.id == id).first()

    def get_multi_by_user(
        self, db: Session, *, user_id: UUID, skip: int = 0, limit: int = 100
    ) -> List[Insight]:
        return (
            db.query(Insight)
            .filter(Insight.user_id == user_id)
            .order_by(Insight.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )

    def create_with_user(
        self, db: Session, *, obj_in: InsightBase, user_id: UUID
    ) -> Insight:
        db_obj = Insight(
            **obj_in.model_dump(),
            user_id=user_id
        )
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj

    def mark_as_read(self, db: Session, *, db_obj: Insight) -> Insight:
        db_obj.is_read = True
        db.add(db_obj)
        db.commit()
        db.refresh(db_obj)
        return db_obj
        
    def remove(self, db: Session, *, id: UUID) -> Insight:
        obj = db.query(Insight).get(id)
        db.delete(obj)
        db.commit()
        return obj

insight = CRUDInsight()
