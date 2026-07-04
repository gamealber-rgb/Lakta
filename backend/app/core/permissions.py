"""
RBAC helpers for admin API routes.
"""
from typing import Optional, Set
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.models.store import Store
from app.models.product import Product


def is_admin(user: User) -> bool:
    return user.role == UserRole.ADMIN


def is_mall_owner(user: User) -> bool:
    return user.role == UserRole.MALL_OWNER


def is_store_owner(user: User) -> bool:
    return user.role == UserRole.STORE_OWNER


def can_access_admin(user: User) -> bool:
    return user.role in (UserRole.ADMIN, UserRole.MALL_OWNER, UserRole.STORE_OWNER)


def require_admin_access(user: User) -> None:
    if not can_access_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )


def require_admin_only(user: User) -> None:
    if not is_admin(user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin role required",
        )


def get_owned_store_ids(db: Session, user: User) -> Set[int]:
    if is_admin(user) or is_mall_owner(user):
        return {row[0] for row in db.query(Store.id).all()}
    if is_store_owner(user):
        return {
            row[0]
            for row in db.query(Store.id).filter(Store.owner_id == user.id).all()
        }
    return set()


def can_manage_store(user: User, store: Store) -> bool:
    if is_admin(user) or is_mall_owner(user):
        return True
    if is_store_owner(user):
        return store.owner_id == user.id
    return False


def get_store_or_403(db: Session, store_id: int, user: User) -> Store:
    store = db.query(Store).filter(Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Store not found")
    if not can_manage_store(user, store):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized for this store")
    return store


def can_manage_product(user: User, product: Product, db: Session) -> bool:
    if is_admin(user) or is_mall_owner(user):
        return True
    if is_store_owner(user) and product.store_id:
        store = db.query(Store).filter(Store.id == product.store_id).first()
        return store is not None and store.owner_id == user.id
    return False


def get_product_or_403(db: Session, product_id: int, user: User) -> Product:
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    if not can_manage_product(user, product, db):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized for this product")
    return product


def filter_stores_query(query, user: User, db: Session):
    if is_admin(user) or is_mall_owner(user):
        return query
    if is_store_owner(user):
        return query.filter(Store.owner_id == user.id)
    return query.filter(Store.id == -1)


def filter_products_query(query, user: User, db: Session):
    if is_admin(user) or is_mall_owner(user):
        return query
    if is_store_owner(user):
        owned_ids = get_owned_store_ids(db, user)
        if not owned_ids:
            return query.filter(Product.id == -1)
        return query.filter(Product.store_id.in_(owned_ids))
    return query.filter(Product.id == -1)


def filter_orders_query(query, user: User, db: Session):
    from app.models.product import Order
    if is_admin(user) or is_mall_owner(user):
        return query
    if is_store_owner(user):
        owned_ids = get_owned_store_ids(db, user)
        if not owned_ids:
            return query.filter(Order.id == -1)
        return query.join(Product, Order.product_id == Product.id).filter(
            Product.store_id.in_(owned_ids)
        )
    return query.filter(Order.id == -1)
