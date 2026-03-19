from typing import Optional
from pydantic import BaseModel, condecimal
from uuid import UUID
from datetime import datetime

class SIPInvestmentBase(BaseModel):
    investment_name: Optional[str] = None
    monthly_amount: Optional[condecimal(max_digits=20, decimal_places=2)] = None
    start_date: Optional[datetime] = None
    current_valuation: Optional[condecimal(max_digits=20, decimal_places=2)] = 0.0
    is_active: Optional[bool] = True

class SIPInvestmentCreate(SIPInvestmentBase):
    investment_name: str
    monthly_amount: condecimal(max_digits=20, decimal_places=2)
    start_date: datetime

class SIPInvestmentUpdate(SIPInvestmentBase):
    pass

class SIPInvestmentInDBBase(SIPInvestmentBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True

class SIPInvestment(SIPInvestmentInDBBase):
    pass
