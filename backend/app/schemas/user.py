"""
User schemas.
"""
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, model_validator
from typing import Optional
from enum import Enum


class UserRole(str, Enum):
    """User role enumeration for schemas."""
    CUSTOMER = "customer"
    STORE_OWNER = "store_owner"
    MALL_OWNER = "mall_owner"
    ADMIN = "admin"


class UserBase(BaseModel):
    """Base user schema."""
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=100)
    phone: Optional[str] = Field(None, pattern=r'^\+?[\d\s-]{8,20}$')


class UserCreate(BaseModel):
    """Schema for user registration (role is always customer)."""
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=100)
    phone: Optional[str] = Field(None, pattern=r'^\+?[\d\s-]{8,20}$')
    password: str = Field(..., min_length=8, max_length=100)


class UserUpdate(BaseModel):
    """Schema for updating user profile."""
    name: Optional[str] = Field(None, min_length=2, max_length=100)
    avatar: Optional[str] = None


class AdminUserUpdate(BaseModel):
    """Schema for admin user management."""
    is_active: Optional[bool] = None
    role: Optional[UserRole] = None


class UserResponse(UserBase):
    """Schema for user response."""
    model_config = {"from_attributes": True}
    
    id: int
    role: UserRole
    is_verified: bool
    is_active: bool
    avatar: Optional[str] = None
    created_at: datetime
    last_login: Optional[datetime] = None


class ChangePassword(BaseModel):
    """Schema for changing password (current password or OTP verification token)."""
    current_password: Optional[str] = None
    verification_token: Optional[str] = None
    new_password: str = Field(..., min_length=8, max_length=100)

    @model_validator(mode="after")
    def require_auth_method(self) -> "ChangePassword":
        if not self.current_password and not self.verification_token:
            raise ValueError("Either current_password or verification_token is required")
        if self.current_password and self.verification_token:
            raise ValueError("Provide either current_password or verification_token, not both")
        return self
