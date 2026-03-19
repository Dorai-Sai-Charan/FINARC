from typing import Optional
from pydantic import BaseModel, condecimal
from uuid import UUID
from datetime import datetime

class SubscriptionBase(BaseModel):
    name: Optional[str] = None
    amount: Optional[condecimal(max_digits=20, decimal_places=2)] = None
    billing_cycle: Optional[str] = "MONTHLY"
    next_billing_date: Optional[datetime] = None
    is_active: Optional[bool] = True

class SubscriptionCreate(SubscriptionBase):
    name: str
    amount: condecimal(max_digits=20, decimal_places=2)
    next_billing_date: datetime

class SubscriptionUpdate(SubscriptionBase):
    pass

class SubscriptionInDBBase(SubscriptionBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class Subscription(SubscriptionInDBBase):
    pass
