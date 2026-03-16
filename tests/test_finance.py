from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_read_accounts_unauthorized():
    response = client.get("/api/v1/accounts")
    assert response.status_code == 401

def test_read_transactions_unauthorized():
    response = client.get("/api/v1/transactions")
    assert response.status_code == 401
