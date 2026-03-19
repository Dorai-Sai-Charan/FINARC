from typing import Optional
from pydantic import BaseModel, condecimal
from uuid import UUID
from datetime import datetime
from app.models.base import TransactionType, TransactionStatus

# Shared properties
class TransactionBase(BaseModel):
    amount: Optional[condecimal(max_digits=20, decimal_places=2)] = None
    type: Optional[TransactionType] = None
    status: Optional[TransactionStatus] = TransactionStatus.COMPLETED
    category_id: Optional[UUID] = None
    goal_id: Optional[UUID] = None
    user_id: Optional[UUID] = None
    description: Optional[str] = None
    tags: Optional[str] = None
    sender_account_id: Optional[UUID] = None
    receiver_account_id: Optional[UUID] = None

# Properties to receive via API on creation
class TransactionCreate(TransactionBase):
    amount: condecimal(max_digits=20, decimal_places=2)
    type: TransactionType

# Properties to receive via API on update
class TransactionUpdate(TransactionBase):
    pass

class TransactionInDBBase(TransactionBase):
    id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# Additional properties to return via API
class Transaction(TransactionInDBBase):
    pass
