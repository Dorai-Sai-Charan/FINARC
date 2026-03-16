from typing import Optional
from pydantic import BaseModel, condecimal
from uuid import UUID
from datetime import datetime
from app.models.base import AccountType

# Shared properties
class AccountBase(BaseModel):
    name: Optional[str] = None
    balance: Optional[condecimal(max_digits=20, decimal_places=2)] = 0.0
    account_type: Optional[AccountType] = AccountType.SAVINGS
    currency: Optional[str] = "USD"

# Properties to receive via API on creation
class AccountCreate(AccountBase):
    name: str

# Properties to receive via API on update
class AccountUpdate(AccountBase):
    pass

class AccountInDBBase(AccountBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

# Additional properties to return via API
class Account(AccountInDBBase):
    pass
