from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_login_invalid_user():
    response = client.post(
        "/api/v1/auth/login",
        data={"username": "nonexistent@example.com", "password": "wrongpassword"}
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Incorrect email or password"

def test_register_user_success():
    # Delete test user if exists
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "testreg_space@example.com",
            "password": "Password123!",
            "first_name": "Sai Charan",
            "last_name": "Mary Anne",
            "mobile_number": "0987654321"
        }
    )
    assert response.status_code == 200
    assert response.json()["first_name"] == "Sai Charan"
    assert response.json()["last_name"] == "Mary Anne"

def test_register_user_invalid_mobile():
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "testmobile@example.com",
            "password": "Password123!",
            "first_name": "Test",
            "last_name": "User",
            "mobile_number": "12345" # Invalid length
        }
    )
    assert response.status_code == 422 # Validation error
