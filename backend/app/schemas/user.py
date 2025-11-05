"""
Pydantic schemas for User API endpoints
"""
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    """Schema for user registration"""
    username: str
    password: str
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    preferred_language: str = "en"


class UserLogin(BaseModel):
    """Schema for user login"""
    username: str
    password: str


class UserResponse(BaseModel):
    """Schema for user response"""
    id: int
    username: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    preferred_language: str
    created_at: datetime
    last_active: datetime
    
    class Config:
        from_attributes = True


class Token(BaseModel):
    """Schema for JWT token response"""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
