from sqlalchemy.orm import Session
from uuid import UUID
from app import crud
from app.schemas.common import InsightBase
from app.models.base import InsightType

class NotificationService:
    def notify(self, db: Session, user_id: UUID, title: str, description: str, type: InsightType = InsightType.ALERT):
        """
        Create a notification (Insight) for a user.
        """
        obj_in = InsightBase(title=title, description=description, type=type)
        return crud.insight.create_with_user(db, obj_in=obj_in, user_id=user_id)

notification_service = NotificationService()
