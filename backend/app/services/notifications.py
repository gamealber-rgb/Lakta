"""Notification creation helpers."""
from __future__ import annotations

import json
import logging
from datetime import datetime, timedelta
from typing import Iterable, Optional

from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.payment import PaymentTransaction
from app.models.product import Order, Product
from app.models.store import Store
from app.models.user import User, UserRole

logger = logging.getLogger(__name__)

PENDING_PAYMENT_REMINDER_MINUTES = 30


def _create_notification(
    db: Session,
    *,
    user_id: int,
    type: str,
    title: str,
    message: str,
    link: Optional[str] = None,
    reference_id: Optional[str] = None,
) -> Notification:
    notification = Notification(
        user_id=user_id,
        type=type,
        title=title,
        message=message,
        link=link,
        reference_id=reference_id,
        is_read=False,
    )
    db.add(notification)
    return notification


def _get_admin_user_ids(db: Session) -> list[int]:
    rows = (
        db.query(User.id)
        .filter(User.role == UserRole.ADMIN, User.is_active.is_(True))
        .all()
    )
    return [row[0] for row in rows]


def _get_store_owner_ids_for_products(db: Session, product_ids: Iterable[int]) -> set[int]:
    store_ids = (
        db.query(Product.store_id)
        .filter(Product.id.in_(list(product_ids)), Product.store_id.isnot(None))
        .distinct()
        .all()
    )
    ids = {row[0] for row in store_ids if row[0] is not None}
    if not ids:
        return set()

    owners = (
        db.query(Store.owner_id)
        .filter(Store.id.in_(ids), Store.owner_id.isnot(None))
        .distinct()
        .all()
    )
    return {row[0] for row in owners if row[0] is not None}


def notify_staff_new_order(
    db: Session,
    *,
    transaction_id: str,
    amount: float,
    currency: str,
    product_ids: list[int],
    customer_name: str,
) -> None:
    """Notify admins and relevant store owners about a new order."""
    recipient_ids = set(_get_admin_user_ids(db))
    recipient_ids.update(_get_store_owner_ids_for_products(db, product_ids))

    title = "طلب جديد"
    message = (
        f"طلب جديد من {customer_name} بقيمة {amount:,.0f} {currency}. "
        f"رقم العملية: {transaction_id}"
    )
    link = "/orders"

    for user_id in recipient_ids:
        _create_notification(
            db,
            user_id=user_id,
            type="new_order",
            title=title,
            message=message,
            link=link,
            reference_id=transaction_id,
        )


def notify_payment_initiated(
    db: Session,
    *,
    user_id: int,
    transaction_id: str,
    amount: float,
    currency: str,
    product_ids: list[int],
    customer_name: str,
) -> None:
    """Customer + staff notifications when Sham Cash checkout starts."""
    _create_notification(
        db,
        user_id=user_id,
        type="order_received",
        title="تم استلام طلبك",
        message=f"تم إنشاء طلبك بنجاح. المبلغ الإجمالي: {amount:,.0f} {currency}.",
        link="/checkout",
        reference_id=transaction_id,
    )
    _create_notification(
        db,
        user_id=user_id,
        type="payment_pending",
        title="في انتظار الدفع",
        message="أكمل الدفع عبر تطبيق شام كاش لإتمام طلبك.",
        link="/checkout",
        reference_id=f"{transaction_id}:pending",
    )
    notify_staff_new_order(
        db,
        transaction_id=transaction_id,
        amount=amount,
        currency=currency,
        product_ids=product_ids,
        customer_name=customer_name,
    )


def notify_payment_completed(
    db: Session,
    *,
    user_id: int,
    transaction_id: str,
    amount: float,
    currency: str,
) -> None:
    _create_notification(
        db,
        user_id=user_id,
        type="payment_completed",
        title="تم الدفع بنجاح",
        message=f"تم تأكيد دفعتك بمبلغ {amount:,.0f} {currency}. شكراً لطلبك!",
        link="/home",
        reference_id=transaction_id,
    )

    for admin_id in _get_admin_user_ids(db):
        _create_notification(
            db,
            user_id=admin_id,
            type="payment_completed",
            title="دفعة مكتملة",
            message=f"تم استلام دفعة شام كاش بمبلغ {amount:,.0f} {currency}. العملية: {transaction_id}",
            link="/orders",
            reference_id=f"admin:{transaction_id}",
        )


def notify_payment_failed(
    db: Session,
    *,
    user_id: int,
    transaction_id: str,
) -> None:
    _create_notification(
        db,
        user_id=user_id,
        type="payment_failed",
        title="فشلت عملية الدفع",
        message="تعذّر إتمام الدفع عبر شام كاش. يمكنك المحاولة مرة أخرى أو اختيار طريقة دفع أخرى.",
        link="/checkout",
        reference_id=transaction_id,
    )


def notify_order_created(
    db: Session,
    *,
    user_id: int,
    order_id: int,
    product_name: str,
    total_price: float,
    product_id: int,
) -> None:
    """Direct order creation (non Sham Cash)."""
    ref = f"order:{order_id}"
    _create_notification(
        db,
        user_id=user_id,
        type="order_received",
        title="تم استلام طلبك",
        message=f"تم تأكيد طلبك لمنتج «{product_name}» بمبلغ {total_price:,.0f} ل.س.",
        link="/home",
        reference_id=ref,
    )

    product = db.query(Product).filter(Product.id == product_id).first()
    customer = db.query(User).filter(User.id == user_id).first()
    customer_name = customer.name if customer else "عميل"

    recipient_ids = set(_get_admin_user_ids(db))
    if product and product.store_id:
        store = db.query(Store).filter(Store.id == product.store_id).first()
        if store and store.owner_id:
            recipient_ids.add(store.owner_id)

    for staff_id in recipient_ids:
        _create_notification(
            db,
            user_id=staff_id,
            type="new_order",
            title="طلب جديد",
            message=f"طلب جديد من {customer_name}: «{product_name}» — {total_price:,.0f} ل.س",
            link="/orders",
            reference_id=ref,
        )


def notify_order_status_changed(
    db: Session,
    *,
    user_id: int,
    order_id: int,
    product_name: str,
    new_status: str,
) -> None:
    status_labels = {
        "pending": "قيد الانتظار",
        "completed": "مكتمل",
        "cancelled": "ملغى",
    }
    label = status_labels.get(new_status, new_status)
    _create_notification(
        db,
        user_id=user_id,
        type="order_status_updated",
        title="تحديث حالة الطلب",
        message=f"تم تحديث حالة طلبك لمنتج «{product_name}» إلى: {label}.",
        link="/home",
        reference_id=f"order:{order_id}:status:{new_status}",
    )


def notify_price_drop(
    db: Session,
    *,
    user_ids: Iterable[int],
    product_id: int,
    product_name: str,
    old_price: float,
    new_price: float,
) -> None:
    savings = old_price - new_price
    if savings <= 0:
        return

    for user_id in user_ids:
        _create_notification(
            db,
            user_id=user_id,
            type="price_drop",
            title="انخفض سعر منتج في مفضلتك",
            message=(
                f"انخفض سعر «{product_name}» من {old_price:,.0f} إلى {new_price:,.0f} ل.س "
                f"(وفّر {savings:,.0f} ل.س)."
            ),
            link=f"/products/{product_id}",
            reference_id=f"price:{product_id}:{new_price}",
        )


def ensure_pending_payment_reminders(db: Session, user_id: int) -> None:
    """Create a reminder if the user has a stale pending Sham Cash payment."""
    cutoff = datetime.utcnow() - timedelta(minutes=PENDING_PAYMENT_REMINDER_MINUTES)
    pending_txs = (
        db.query(PaymentTransaction)
        .filter(
            PaymentTransaction.user_id == user_id,
            PaymentTransaction.status == "pending",
            PaymentTransaction.created_at <= cutoff,
        )
        .all()
    )

    for tx in pending_txs:
        ref = f"{tx.transaction_id}:reminder"
        exists = (
            db.query(Notification.id)
            .filter(
                Notification.user_id == user_id,
                Notification.reference_id == ref,
            )
            .first()
        )
        if exists:
            continue

        _create_notification(
            db,
            user_id=user_id,
            type="payment_reminder",
            title="تذكير: أكمل الدفع",
            message=(
                f"لديك عملية دفع معلّقة بمبلغ {tx.amount:,.0f} {tx.currency}. "
                "أكمل الدفع عبر شام كاش لإتمام طلبك."
            ),
            link="/checkout",
            reference_id=ref,
        )
