"""Admin order management."""
from typing import Annotated, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.user import User
from app.models.product import Order, Product
from app.schemas.admin import AdminOrderResponse, AdminOrderUpdate
from app.core.dependencies import get_admin_user
from app.core.permissions import filter_orders_query, is_store_owner, get_owned_store_ids
from app.services.notifications import notify_order_status_changed

router = APIRouter(prefix="/orders", tags=["Admin Orders"])


def _order_to_response(order: Order) -> AdminOrderResponse:
    return AdminOrderResponse(
        id=order.id,
        user_id=order.user_id,
        product_id=order.product_id,
        quantity=order.quantity,
        total_price=order.total_price,
        status=order.status,
        created_at=order.created_at,
        user=order.user,
        product=order.product,
    )


@router.get("", response_model=List[AdminOrderResponse])
def list_orders(
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
    skip: int = 0,
    limit: int = 50,
):
    query = (
        db.query(Order)
        .options(joinedload(Order.user), joinedload(Order.product))
    )
    query = filter_orders_query(query, current_user, db)
    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    return [_order_to_response(o) for o in orders]


@router.get("/{order_id}", response_model=AdminOrderResponse)
def get_order(
    order_id: int,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    query = (
        db.query(Order)
        .options(joinedload(Order.user), joinedload(Order.product))
        .filter(Order.id == order_id)
    )
    if is_store_owner(current_user):
        owned = get_owned_store_ids(db, current_user)
        if not owned:
            raise HTTPException(status_code=404, detail="Order not found")
        query = query.join(Product, Order.product_id == Product.id).filter(
            Product.store_id.in_(owned)
        )
    order = query.first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return _order_to_response(order)


@router.patch("/{order_id}", response_model=AdminOrderResponse)
def update_order_status(
    order_id: int,
    data: AdminOrderUpdate,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    query = db.query(Order).filter(Order.id == order_id)
    if is_store_owner(current_user):
        owned = get_owned_store_ids(db, current_user)
        query = query.join(Product, Order.product_id == Product.id).filter(
            Product.store_id.in_(owned)
        )
    order = query.first()
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    allowed = {"pending", "completed", "cancelled"}
    if data.status not in allowed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Status must be one of: {', '.join(sorted(allowed))}",
        )

    old_status = order.status
    product = db.query(Product).filter(Product.id == order.product_id).first()
    product_name = product.name if product else "منتج"

    order.status = data.status
    if old_status != data.status:
        notify_order_status_changed(
            db,
            user_id=order.user_id,
            order_id=order.id,
            product_name=product_name,
            new_status=data.status,
        )
    db.commit()
    db.refresh(order)
    order = (
        db.query(Order)
        .options(joinedload(Order.user), joinedload(Order.product))
        .filter(Order.id == order_id)
        .first()
    )
    return _order_to_response(order)
