from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from typing import Annotated, List, Optional
import re
import uuid
from app.database import get_db
from app.models.store import Store
from app.models.user import User
from app.schemas.store import StoreCreate, StoreUpdate, StoreResponse
from app.core.dependencies import get_admin_user
from app.core.permissions import (
    is_admin,
    is_store_owner,
    get_store_or_403,
    can_manage_store,
)
from app.api.v1.admin._helpers import store_to_response

router = APIRouter(prefix="/stores", tags=["stores"])


def generate_slug(name: str) -> str:
    slug = name.strip().lower().replace(" ", "-")
    slug = re.sub(r"[^\w\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF-]", "", slug)
    return f"{slug}-{str(uuid.uuid4())[:8]}"


@router.get("", response_model=List[StoreResponse])
def get_stores(
    skip: int = 0,
    limit: int = 100,
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """Get all stores"""
    query = db.query(Store)
    if search:
        term = f"%{search}%"
        query = query.filter(or_(Store.name.ilike(term), Store.slug.ilike(term)))
    stores = query.offset(skip).limit(limit).all()
    return [store_to_response(s) for s in stores]


@router.get("/active", response_model=List[StoreResponse])
def get_active_stores(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all active stores"""
    stores = db.query(Store).filter(Store.is_active == 1).offset(skip).limit(limit).all()
    return [store_to_response(s) for s in stores]


@router.get("/{store_id}", response_model=StoreResponse)
def get_store(store_id: int, db: Session = Depends(get_db)):
    """Get a single store by ID"""
    store = db.query(Store).filter(Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    return store_to_response(store)


@router.get("/slug/{slug}", response_model=StoreResponse)
def get_store_by_slug(slug: str, db: Session = Depends(get_db)):
    """Get a single store by slug"""
    store = db.query(Store).filter(Store.slug == slug).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    return store_to_response(store)


@router.post("", response_model=StoreResponse, status_code=status.HTTP_201_CREATED)
def create_store(
    store: StoreCreate,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    """Create a store (admin / store owner — requires Bearer token)."""
    slug = store.slug if store.slug else generate_slug(store.name)
    if db.query(Store).filter(Store.slug == slug).first():
        raise HTTPException(status_code=400, detail="Store slug already exists")

    owner_id = store.owner_id
    if is_store_owner(current_user):
        owner_id = current_user.id
    elif owner_id is None and is_admin(current_user):
        owner_id = None

    db_store = Store(
        name=store.name,
        slug=slug,
        description=store.description,
        logo=store.logo,
        banner=store.banner,
        phone=store.phone,
        email=store.email,
        address=store.address,
        owner_id=owner_id,
    )
    db.add(db_store)
    db.commit()
    db.refresh(db_store)
    return store_to_response(db_store)


@router.put("/{store_id}", response_model=StoreResponse)
def update_store(
    store_id: int,
    store: StoreUpdate,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    """Update a store (admin / store owner — requires Bearer token)."""
    db_store = get_store_or_403(db, store_id, current_user)
    update_data = store.model_dump(exclude_unset=True)

    if "owner_id" in update_data and not is_admin(current_user):
        del update_data["owner_id"]

    if "is_active" in update_data:
        update_data["is_active"] = 1 if update_data["is_active"] else 0

    for key, value in update_data.items():
        setattr(db_store, key, value)

    db.commit()
    db.refresh(db_store)
    return store_to_response(db_store)


@router.delete("/{store_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_store(
    store_id: int,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    """Delete a store (admin / store owner — requires Bearer token)."""
    db_store = get_store_or_403(db, store_id, current_user)
    if not can_manage_store(current_user, db_store):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    db.delete(db_store)
    db.commit()
    return None
