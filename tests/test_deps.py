import pytest
from fastapi import HTTPException
from app.api import deps
from app.core import security
from app.schemas.common import TokenData
from app.models.base import User
from sqlalchemy.orm import Session
from unittest.mock import MagicMock

def test_get_current_user_success():
    # Mock DB and User
    db = MagicMock(spec=Session)
    user_id = "550e8400-e29b-41d4-a716-446655440000"
    mock_user = User(id=user_id, email="test@example.com")
    db.query().filter().first.return_value = mock_user
    
    # Create token
    token = security.create_access_token(subject=user_id)
    
    # Call dependency
    user = deps.get_current_user(db=db, token=token)
    
    assert user.id == user_id
    assert user.email == "test@example.com"

def test_get_current_user_invalid_token():
    db = MagicMock(spec=Session)
    invalid_token = "invalidtoken"
    
    with pytest.raises(HTTPException) as excinfo:
        deps.get_current_user(db=db, token=invalid_token)
    
    assert excinfo.value.status_code == 403
    assert excinfo.value.detail == "Could not validate credentials"

def test_get_current_user_not_found():
    db = MagicMock(spec=Session)
    user_id = "550e8400-e29b-41d4-a716-446655440000"
    db.query().filter().first.return_value = None
    
    token = security.create_access_token(subject=user_id)
    
    with pytest.raises(HTTPException) as excinfo:
        deps.get_current_user(db=db, token=token)
    
    assert excinfo.value.status_code == 404
    assert excinfo.value.detail == "User not found"
