import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database.session import SessionLocal
from app.models.base import User, Account, Transaction, Budget, Category
import uuid

client = TestClient(app)

@pytest.fixture
def db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def test_full_financial_flow(db):
    # 1. Setup: Create unique test user and login
    email = f"e2e_{uuid.uuid4().hex[:8]}@example.com"
    password = "Password123!"
    client.post("/api/v1/auth/register", json={
        "email": email, "password": password, "first_name": "Test", "last_name": "User", "mobile_number": "1234567890"
    })
    
    login_res = client.post("/api/v1/auth/login", data={"username": email, "password": password})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. Setup: Create Category
    cat_res = client.post("/api/v1/finance/categories", headers=headers, json={"name": "Food"})
    category_id = cat_res.json()["id"]
    
    # 3. Setup: Create Account
    acc_res = client.post("/api/v1/accounts", headers=headers, json={"name": "Checking", "balance": 1000.0, "account_type": "SAVINGS"})
    account_id = acc_res.json()["id"]
    
    # 4. Setup: Set Budget
    bud_res = client.post("/api/v1/finance/budgets", headers=headers, json={"category_id": category_id, "amount": 500.0})
    budget_id = bud_res.json()["id"]
    
    # 5. Execute: Withdraw transaction (Expense)
    client.post("/api/v1/transactions", headers=headers, json={
        "sender_account_id": account_id,
        "amount": 100.0,
        "type": "WITHDRAW",
        "category_id": category_id,
        "description": "Lunch"
    })
    
    # 6. Verify: Account Balance
    acc_verify = client.get(f"/api/v1/accounts", headers=headers).json()
    assert float(acc_verify[0]["balance"]) == 900.0
    
    # 7. Verify: Budget current_spent
    bud_verify = client.get(f"/api/v1/finance/budgets", headers=headers).json()
    assert float(bud_verify[0]["current_spent"]) == 100.0
    
    # 8. Execute: Delete transaction
    trans_list = client.get("/api/v1/transactions", headers=headers).json()
    trans_id = trans_list[0]["id"]
    client.delete(f"/api/v1/transactions/{trans_id}", headers=headers)
    
    # 9. Verify: Reversion
    acc_verify_2 = client.get(f"/api/v1/accounts", headers=headers).json()
    assert float(acc_verify_2[0]["balance"]) == 1000.0
    
    bud_verify_2 = client.get(f"/api/v1/finance/budgets", headers=headers).json()
    assert float(bud_verify_2[0]["current_spent"]) == 0.0
    
    # 10. Cleanup
    user = db.query(User).filter(User.email == email).first()
    if user:
        db.delete(user)
        db.commit()
