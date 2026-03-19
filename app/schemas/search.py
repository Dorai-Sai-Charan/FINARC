from typing import List
from pydantic import BaseModel
from .transaction import Transaction
from .account import Account
from .finance import Category

class SearchResults(BaseModel):
    transactions: List[Transaction] = []
    accounts: List[Account] = []
    categories: List[Category] = []
