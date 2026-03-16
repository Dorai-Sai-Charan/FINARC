from typing import Optional, Any, List
from pydantic import BaseModel, EmailStr, Field, field_validator
import re
from uuid import UUID
from datetime import datetime

# Shared properties
class UserBase(BaseModel):
    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    preferred_name: Optional[str] = None
    mobile_number: Optional[str] = None
    is_active: Optional[bool] = True

# Properties to receive via API on creation
class UserCreate(UserBase):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=64)
    first_name: str = Field(..., min_length=2, max_length=50)
    last_name: str = Field(..., min_length=2, max_length=50)
    mobile_number: str = Field(..., min_length=10, max_length=10)

    @field_validator('first_name', 'last_name', 'preferred_name')
    @classmethod
    def validate_alphabetic(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        v = v.strip()
        if not v:
            return None if v == 'preferred_name' else v # Simple check, actual validation below
        if not re.match(r'^[a-zA-Z ]+$', v):
            raise ValueError('Must contain only alphabetic characters and spaces')
        return v

    @field_validator('mobile_number')
    @classmethod
    def validate_mobile(cls, v: str) -> str:
        v = v.strip()
        if not re.match(r'^\d{10}$', v):
            raise ValueError('Mobile number must contain exactly 10 digits')
        return v

    @field_validator('password')
    @classmethod
    def validate_password(cls, v: str) -> str:
        if ' ' in v:
            raise ValueError('Password should not contain spaces')
        if not re.search(r'[A-Z]', v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not re.search(r'[a-z]', v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not re.search(r'\d', v):
            raise ValueError('Password must contain at least one numeric digit')
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', v):
            raise ValueError('Password must contain at least one special character')
        return v

# Properties to receive via API on update
class UserUpdate(UserBase):
    password: Optional[str] = None

class UserInDBBase(UserBase):
    id: Optional[UUID] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Additional properties to return via API
class User(UserInDBBase):
    pass

# Additional properties stored in DB
class UserInDB(UserInDBBase):
    hashed_password: str
