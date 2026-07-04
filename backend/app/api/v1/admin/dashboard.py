"""Admin dashboard statistics."""
from datetime import datetime, timedelta
from typing import Annotated
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from app.database import get_db
from app.models.user import User
from app.models.store import Store
from app.models.product import Product, ProductView, Order
from app.core.dependencies import get_admin_user
from app.core.permissions import is_store_owner, get_owned_store_ids
from app.schemas.admin import DashboardStats, SalesDayItem, CategoryCount

router = APIRouter(prefix="/dashboard", tags=["Admin Dashboard"])


def _sales_by_day(db: Session, store_ids, days: int = 7):
    since = datetime.utcnow() - timedelta(days=days)
    query = db.query(
        cast(Order.created_at, Date).label("day"),
        func.coalesce(func.sum(Order.total_price), 0.0).label("revenue"),
        func.count(Order.id).label("orders"),
    ).filter(Order.created_at >= since)
    if store_ids is not None:
        query = query.join(Product, Order.product_id == Product.id).filter(
            Product.store_id.in_(store_ids)
        )
    rows = query.group_by("day").order_by("day").all()
    return [
        SalesDayItem(date=str(day), revenue=float(revenue), orders=int(orders))
        for day, revenue, orders in rows
    ]


def _category_breakdown(db: Session, store_ids):
    query = db.query(Product.category, func.count(Product.id).label("cnt")).group_by(Product.category)
    if store_ids is not None:
        query = query.filter(Product.store_id.in_(store_ids))
    rows = query.order_by(func.count(Product.id).desc()).limit(8).all()
    return [CategoryCount(category=cat or "أخرى", count=int(cnt)) for cat, cnt in rows]


def _popular_products(db: Session, limit: int, store_ids):
    query = (
        db.query(Product, func.count(ProductView.id).label("view_count"))
        .outerjoin(ProductView, Product.id == ProductView.product_id)
    )
    if store_ids is not None:
        query = query.filter(Product.store_id.in_(store_ids))
    rows = (
        query.group_by(Product.id)
        .order_by(func.count(ProductView.id).desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": p.id,
            "name": p.name,
            "price": p.price,
            "image": p.image,
            "category": p.category,
            "description": p.description,
            "original_price": p.original_price,
            "store_id": p.store_id,
            "created_at": p.created_at,
            "updated_at": p.updated_at,
            "view_count": view_count,
        }
        for p, view_count in rows
    ]


def _best_selling(db: Session, limit: int, store_ids: set | None):
    query = (
        db.query(Product, func.count(Order.id).label("order_count"))
        .outerjoin(Order, Product.id == Order.product_id)
        .filter(Order.status == "completed")
    )
    if store_ids is not None:
        query = query.filter(Product.store_id.in_(store_ids))
    rows = (
        query.group_by(Product.id)
        .order_by(func.count(Order.id).desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": p.id,
            "name": p.name,
            "price": p.price,
            "image": p.image,
            "category": p.category,
            "description": p.description,
            "original_price": p.original_price,
            "store_id": p.store_id,
            "created_at": p.created_at,
            "updated_at": p.updated_at,
            "order_count": order_count,
        }
        for p, order_count in rows
    ]


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
    limit: int = 10,
):
    """Platform or store-scoped dashboard statistics."""
    store_ids = None
    if is_store_owner(current_user):
        store_ids = get_owned_store_ids(db, current_user)
        if not store_ids:
            return DashboardStats(
                users_count=0,
                active_stores_count=0,
                products_count=0,
                orders_count=0,
                total_revenue=0.0,
                popular_products=[],
                best_selling_products=[],
                sales_by_day=[],
                category_breakdown=[],
            )

    users_count = db.query(func.count(User.id)).scalar() or 0
    if is_store_owner(current_user):
        users_count = 0

    stores_q = db.query(func.count(Store.id)).filter(Store.is_active == 1)
    if store_ids is not None:
        stores_q = stores_q.filter(Store.id.in_(store_ids))
    active_stores_count = stores_q.scalar() or 0

    products_q = db.query(func.count(Product.id))
    if store_ids is not None:
        products_q = products_q.filter(Product.store_id.in_(store_ids))
    products_count = products_q.scalar() or 0

    orders_q = db.query(func.count(Order.id))
    revenue_q = db.query(func.coalesce(func.sum(Order.total_price), 0.0))
    if store_ids is not None:
        orders_q = orders_q.join(Product, Order.product_id == Product.id).filter(
            Product.store_id.in_(store_ids)
        )
        revenue_q = revenue_q.join(Product, Order.product_id == Product.id).filter(
            Product.store_id.in_(store_ids)
        )

    orders_count = orders_q.scalar() or 0
    total_revenue = float(revenue_q.scalar() or 0.0)

    return DashboardStats(
        users_count=users_count,
        active_stores_count=active_stores_count,
        products_count=products_count,
        orders_count=orders_count,
        total_revenue=total_revenue,
        popular_products=_popular_products(db, limit, store_ids),
        best_selling_products=_best_selling(db, limit, store_ids),
        sales_by_day=_sales_by_day(db, store_ids),
        category_breakdown=_category_breakdown(db, store_ids),
    )
