from typing import Optional
from pydantic import BaseModel, condecimal
from uuid import UUID
from datetime import datetime
from app.models.base import RecurrenceFrequency, TransactionType

# Category Schemas
class CategoryBase(BaseModel):
    name: Optional[str] = None

class CategoryCreate(CategoryBase):
    name: str

class CategoryUpdate(CategoryBase):
    pass

class CategoryInDBBase(CategoryBase):
    id: UUID
    user_id: UUID

    class Config:
        from_attributes = True

class Category(CategoryInDBBase):
    pass

# Budget Schemas
class BudgetBase(BaseModel):
    category_id: Optional[UUID] = None
    amount: Optional[condecimal(max_digits=20, decimal_places=2)] = None
    current_spent: Optional[condecimal(max_digits=20, decimal_places=2)] = 0.0
    month: Optional[int] = None
    year: Optional[int] = None
    period: Optional[str] = "MONTHLY"
    alert_threshold: Optional[condecimal(max_digits=5, decimal_places=2)] = 0.80

class BudgetCreate(BudgetBase):
    category_id: UUID
    amount: condecimal(max_digits=20, decimal_places=2)

class BudgetUpdate(BudgetBase):
    pass

class BudgetInDBBase(BudgetBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class Budget(BudgetInDBBase):
    pass

# Goal Schemas
class GoalBase(BaseModel):
    name: Optional[str] = None
    target_amount: Optional[condecimal(max_digits=20, decimal_places=2)] = None
    current_amount: Optional[condecimal(max_digits=20, decimal_places=2)] = 0.0
    deadline: Optional[datetime] = None

class GoalCreate(GoalBase):
    name: str
    target_amount: condecimal(max_digits=20, decimal_places=2)

class GoalUpdate(GoalBase):
    pass

class GoalInDBBase(GoalBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class Goal(GoalInDBBase):
    pass

# Recurring Transaction Schemas
class RecurringTransactionBase(BaseModel):
    account_id: Optional[UUID] = None
    amount: Optional[condecimal(max_digits=20, decimal_places=2)] = None
    type: Optional[TransactionType] = None
    category_id: Optional[UUID] = None
    frequency: Optional[RecurrenceFrequency] = None
    next_run_date: Optional[datetime] = None
    description: Optional[str] = None
    is_active: Optional[bool] = True

class RecurringTransactionCreate(RecurringTransactionBase):
    account_id: UUID
    amount: condecimal(max_digits=20, decimal_places=2)
    type: TransactionType
    frequency: RecurrenceFrequency
    next_run_date: datetime

class RecurringTransactionUpdate(RecurringTransactionBase):
    pass

class RecurringTransactionInDBBase(RecurringTransactionBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class RecurringTransaction(RecurringTransactionInDBBase):
    pass
