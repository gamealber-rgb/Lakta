"""Admin user management."""
from typing import Annotated, List, Union
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.database import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserResponse, AdminUserUpdate
from app.schemas.admin import MallOwnerUserResponse
from app.core.dependencies import get_admin_user, get_admin_only_user
from app.core.permissions import is_admin, is_mall_owner

router = APIRouter(prefix="/users", tags=["Admin Users"])


@router.get("", response_model=List[Union[UserResponse, MallOwnerUserResponse]])
def list_users(
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    role: UserRole | None = Query(None),
    is_active: bool | None = Query(None),
    search: str | None = Query(None),
):
    """List users with optional filters. mall_owner gets limited fields."""
    if is_store_owner_only(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    query = db.query(User)
    if role is not None:
        query = query.filter(User.role == role)
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
    if search:
        term = f"%{search}%"
        query = query.filter(or_(User.name.ilike(term), User.email.ilike(term)))

    users = query.offset(skip).limit(limit).all()
    if is_mall_owner(current_user) and not is_admin(current_user):
        return [MallOwnerUserResponse.model_validate(u) for u in users]
    return users


def is_store_owner_only(user: User) -> bool:
    return user.role == UserRole.STORE_OWNER


@router.get("/{user_id}", response_model=Union[UserResponse, MallOwnerUserResponse])
def get_user(
    user_id: int,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    if is_store_owner_only(current_user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if is_mall_owner(current_user) and not is_admin(current_user):
        return MallOwnerUserResponse.model_validate(user)
    return user


@router.patch("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    data: AdminUserUpdate,
    current_user: Annotated[User, Depends(get_admin_only_user)],
    db: Session = Depends(get_db),
):
    """Update user role or active status (admin only)."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if data.is_active is not None:
        user.is_active = data.is_active
    if data.role is not None:
        user.role = UserRole(data.role.value)

    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", response_model=UserResponse)
def deactivate_user(
    user_id: int,
    current_user: Annotated[User, Depends(get_admin_only_user)],
    db: Session = Depends(get_db),
):
    """Soft-delete user by setting is_active=false."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot deactivate your own account",
        )

    user.is_active = False
    db.commit()
    db.refresh(user)
    return user
