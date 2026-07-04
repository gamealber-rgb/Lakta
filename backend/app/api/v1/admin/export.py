"""Admin CSV export endpoints."""
import csv
import io
from typing import Annotated
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models.user import User
from app.models.product import Product, Order
from app.core.dependencies import get_admin_user
from app.core.permissions import filter_orders_query, filter_products_query

router = APIRouter(prefix="/export", tags=["Admin Export"])


def _csv_response(rows: list[list], filename: str) -> StreamingResponse:
    output = io.StringIO()
    writer = csv.writer(output)
    for row in rows:
        writer.writerow(row)
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/orders")
def export_orders(
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
    limit: int = 5000,
):
    query = (
        db.query(Order)
        .options(joinedload(Order.user), joinedload(Order.product))
        .order_by(Order.created_at.desc())
    )
    query = filter_orders_query(query, current_user, db)
    orders = query.limit(limit).all()

    rows = [["id", "user_name", "user_email", "product", "quantity", "total_price", "status", "created_at"]]
    for o in orders:
        rows.append([
            o.id,
            o.user.name if o.user else o.user_id,
            o.user.email if o.user else "",
            o.product.name if o.product else o.product_id,
            o.quantity,
            o.total_price,
            o.status,
            o.created_at.isoformat() if o.created_at else "",
        ])
    return _csv_response(rows, "orders.csv")


@router.get("/products")
def export_products(
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
    limit: int = 5000,
):
    query = filter_products_query(db.query(Product), current_user, db)
    products = query.order_by(Product.id.desc()).limit(limit).all()

    rows = [["id", "name", "category", "price", "original_price", "store_id", "created_at"]]
    for p in products:
        rows.append([
            p.id,
            p.name,
            p.category,
            p.price,
            p.original_price or "",
            p.store_id or "",
            p.created_at.isoformat() if p.created_at else "",
        ])
    return _csv_response(rows, "products.csv")
