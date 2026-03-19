from pydantic import BaseModel
from .user import User

class ProfileOverview(BaseModel):
    user: User
    total_balance: float
    total_transactions: int
    monthly_income: float
    monthly_expense: float
