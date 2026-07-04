"""Checkout payment endpoints — Sham Cash integration."""
import json
import logging
from datetime import datetime
from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.config import settings
from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.payment import PaymentTransaction
from app.models.product import Order, Product
from app.models.user import User
from app.schemas.payment import (
    PaymentStatusResponse,
    ShamCashCallbackPayload,
    ShamCashInitiateRequest,
    ShamCashInitiateResponse,
)
from app.services.sham_cash import (
    ShamCashError,
    generate_transaction_id,
    initiate_sham_cash_payment,
    resolve_sham_cash_qr_url,
    verify_callback_signature,
)
from app.services.notifications import (
    notify_payment_completed,
    notify_payment_failed,
    notify_payment_initiated,
)
from app.models.notification import Notification

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/payments/sham-cash", tags=["Payments"])


def _validate_cart_and_total(db: Session, body: ShamCashInitiateRequest) -> tuple[float, list[dict]]:
    """Server-side price validation — never trust client totals."""
    total = 0.0
    snapshot: list[dict] = []

    for item in body.items:
        product = db.query(Product).filter(Product.id == item.product_id).first()
        if not product:
            raise HTTPException(status_code=404, detail=f"Product {item.product_id} not found")
        if abs(product.price - item.unit_price) > 0.01:
            raise HTTPException(
                status_code=400,
                detail=f"Price mismatch for product {product.name}. Refresh and try again.",
            )
        line_total = round(product.price * item.quantity, 2)
        total += line_total
        snapshot.append(
            {
                "product_id": product.id,
                "name": product.name,
                "quantity": item.quantity,
                "unit_price": product.price,
                "line_total": line_total,
            }
        )

    return round(total, 2), snapshot


def _create_pending_orders(
    db: Session,
    user_id: int,
    checkout_ref: str,
    snapshot: list[dict],
) -> List[Order]:
    orders: List[Order] = []
    for line in snapshot:
        order = Order(
            user_id=user_id,
            product_id=line["product_id"],
            quantity=line["quantity"],
            total_price=line["line_total"],
            status="pending",
            payment_method="sham_cash",
            checkout_reference=checkout_ref,
        )
        db.add(order)
        orders.append(order)
    return orders


@router.post("/initiate", response_model=ShamCashInitiateResponse)
async def initiate_payment(
    body: ShamCashInitiateRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db),
):
    """Create pending transaction + orders, then request Sham Cash payment session."""
    total, snapshot = _validate_cart_and_total(db, body)
    transaction_id = generate_transaction_id()

    callback_url = f"{settings.API_PUBLIC_URL.rstrip('/')}{settings.API_PREFIX}/payments/sham-cash/callback"

    try:
        gateway = await initiate_sham_cash_payment(
            transaction_id=transaction_id,
            amount=total,
            customer_name=body.customer_name,
            customer_phone=body.customer_phone,
            callback_url=callback_url,
        )
    except ShamCashError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    qr_code_url = gateway.get("qr_code_url") or resolve_sham_cash_qr_url(gateway.get("qr_code"))

    tx = PaymentTransaction(
        transaction_id=transaction_id,
        gateway_transaction_id=gateway.get("gateway_transaction_id"),
        user_id=current_user.id,
        amount=total,
        currency=settings.SHAM_CASH_CURRENCY,
        status="pending",
        payment_method="sham_cash",
        items_json=json.dumps(snapshot, ensure_ascii=False),
        customer_name=body.customer_name,
        customer_phone=body.customer_phone,
        customer_address=body.customer_address,
        notes=body.notes,
        redirect_url=gateway.get("redirect_url"),
        qr_code=qr_code_url,
        gateway_payload=json.dumps(gateway.get("raw", {}), ensure_ascii=False),
    )
    db.add(tx)
    _create_pending_orders(db, current_user.id, transaction_id, snapshot)
    product_ids = [line["product_id"] for line in snapshot]
    notify_payment_initiated(
        db,
        user_id=current_user.id,
        transaction_id=transaction_id,
        amount=total,
        currency=settings.SHAM_CASH_CURRENCY,
        product_ids=product_ids,
        customer_name=body.customer_name,
    )
    db.commit()

    return ShamCashInitiateResponse(
        transaction_id=transaction_id,
        amount=total,
        currency=settings.SHAM_CASH_CURRENCY,
        redirect_url=gateway.get("redirect_url"),
        qr_code=qr_code_url,
        qr_code_url=qr_code_url,
        status="pending",
    )


@router.post("/callback")
async def sham_cash_callback(
    request: Request,
    db: Session = Depends(get_db),
):
    """
    Webhook from Sham Cash servers after payment.
    Verifies HMAC signature before updating transaction and orders.
    """
    try:
        raw = await request.json()
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid JSON body") from exc

    signature = raw.get("signature", "")
    if not verify_callback_signature(raw, signature):
        logger.warning("Sham Cash callback signature verification failed for %s", raw.get("transaction_id"))
        raise HTTPException(status_code=403, detail="Invalid signature")

    try:
        payload = ShamCashCallbackPayload(**raw)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid callback payload") from exc

    tx = db.query(PaymentTransaction).filter(
        PaymentTransaction.transaction_id == payload.transaction_id
    ).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")

    orders = db.query(Order).filter(Order.checkout_reference == payload.transaction_id).all()
    normalized = payload.status.lower()

    if normalized in ("success", "completed", "paid"):
        tx.status = "completed"
        tx.callback_verified = True
        tx.paid_at = datetime.utcnow()
        if payload.gateway_transaction_id:
            tx.gateway_transaction_id = payload.gateway_transaction_id
        for order in orders:
            order.status = "completed"
        notify_payment_completed(
            db,
            user_id=tx.user_id,
            transaction_id=tx.transaction_id,
            amount=tx.amount,
            currency=tx.currency,
        )
        logger.info("Payment completed: %s", payload.transaction_id)
    else:
        tx.status = "failed"
        tx.callback_verified = True
        for order in orders:
            order.status = "cancelled"
        notify_payment_failed(
            db,
            user_id=tx.user_id,
            transaction_id=tx.transaction_id,
        )
        logger.info("Payment failed: %s — status=%s", payload.transaction_id, payload.status)

    db.commit()
    return {"ok": True, "transaction_id": payload.transaction_id, "status": tx.status}


@router.get("/status/{transaction_id}", response_model=PaymentStatusResponse)
def get_payment_status(
    transaction_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db),
):
    """Poll payment status after redirect (frontend clears cart on completed)."""
    tx = db.query(PaymentTransaction).filter(
        PaymentTransaction.transaction_id == transaction_id,
        PaymentTransaction.user_id == current_user.id,
    ).first()
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")

    if tx.status == "completed":
        exists = (
            db.query(Notification.id)
            .filter(
                Notification.user_id == tx.user_id,
                Notification.type == "payment_completed",
                Notification.reference_id == tx.transaction_id,
            )
            .first()
        )
        if not exists:
            notify_payment_completed(
                db,
                user_id=tx.user_id,
                transaction_id=tx.transaction_id,
                amount=tx.amount,
                currency=tx.currency,
            )
            db.commit()
    elif tx.status == "failed":
        exists = (
            db.query(Notification.id)
            .filter(
                Notification.user_id == tx.user_id,
                Notification.type == "payment_failed",
                Notification.reference_id == tx.transaction_id,
            )
            .first()
        )
        if not exists:
            notify_payment_failed(
                db,
                user_id=tx.user_id,
                transaction_id=tx.transaction_id,
            )
            db.commit()

    order_ids = [
        o.id
        for o in db.query(Order).filter(Order.checkout_reference == transaction_id).all()
    ]

    return PaymentStatusResponse(
        transaction_id=tx.transaction_id,
        status=tx.status,
        amount=tx.amount,
        currency=tx.currency,
        redirect_url=tx.redirect_url,
        qr_code=tx.qr_code,
        qr_code_url=tx.qr_code or resolve_sham_cash_qr_url(),
        paid_at=tx.paid_at,
        order_ids=order_ids,
    )
