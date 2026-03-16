from typing import Optional, List
from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from app.models.base import InsightType

# Insight Schemas
class InsightBase(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    type: Optional[InsightType] = InsightType.TIP
    is_read: Optional[bool] = False

class InsightInDBBase(InsightBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class Insight(InsightInDBBase):
    pass

# Audit Log Schemas (Read-only for users)
class AuditLogBase(BaseModel):
    action: str
    resource_type: str
    resource_id: Optional[str] = None
    payload: Optional[str] = None
    timestamp: datetime

class AuditLogInDBBase(AuditLogBase):
    id: UUID
    user_id: Optional[UUID] = None

    class Config:
        from_attributes = True

class AuditLog(AuditLogInDBBase):
    pass

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    refresh_token: Optional[str] = None

class TokenData(BaseModel):
    sub: Optional[str] = None
