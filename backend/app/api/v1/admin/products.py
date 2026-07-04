"""Admin product management."""
from typing import Annotated, List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.store import Store
from app.models.product import Product
from app.models.favorite import UserFavorite
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse
from app.core.dependencies import get_admin_user
from app.core.permissions import (
    is_store_owner,
    filter_products_query,
    get_product_or_403,
)
from app.services.notifications import notify_price_drop

router = APIRouter(prefix="/products", tags=["Admin Products"])


def _validate_store_access(db: Session, user: User, store_id: Optional[int]) -> None:
    if store_id is None:
        return
    store = db.query(Store).filter(Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    if is_store_owner(user) and store.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized for this store")


@router.get("", response_model=List[ProductResponse])
def list_products(
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
    store_id: Optional[int] = Query(None),
    category: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    query = filter_products_query(db.query(Product), current_user, db)
    if store_id is not None:
        query = query.filter(Product.store_id == store_id)
    if category:
        query = query.filter(Product.category == category)
    if search:
        query = query.filter(Product.name.ilike(f"%{search}%"))
    return query.offset(skip).limit(limit).all()


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(
    product_id: int,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    return get_product_or_403(db, product_id, current_user)


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    product: ProductCreate,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    _validate_store_access(db, current_user, product.store_id)
    db_product = Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.patch("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product: ProductUpdate,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    db_product = get_product_or_403(db, product_id, current_user)
    old_price = db_product.price
    update_data = product.model_dump(exclude_unset=True)
    if "store_id" in update_data:
        _validate_store_access(db, current_user, update_data["store_id"])
    for key, value in update_data.items():
        setattr(db_product, key, value)

    new_price = db_product.price
    if "price" in update_data and new_price < old_price:
        favorited_user_ids = [
            row[0]
            for row in db.query(UserFavorite.user_id)
            .filter(UserFavorite.product_id == product_id)
            .all()
        ]
        if favorited_user_ids:
            notify_price_drop(
                db,
                user_ids=favorited_user_ids,
                product_id=product_id,
                product_name=db_product.name,
                old_price=old_price,
                new_price=new_price,
            )

    db.commit()
    db.refresh(db_product)
    return db_product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    db_product = get_product_or_403(db, product_id, current_user)
    db.delete(db_product)
    db.commit()
    return None
