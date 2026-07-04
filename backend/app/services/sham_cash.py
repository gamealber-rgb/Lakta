"""
Sham Cash payment gateway client.
Merchant credentials and endpoints are configured via environment variables.
"""
import hashlib
import hmac
import json
import logging
import uuid
from typing import Any, Optional

import httpx

from app.config import settings

logger = logging.getLogger(__name__)


class ShamCashError(Exception):
    pass


def generate_transaction_id() -> str:
    return f"LKT-{uuid.uuid4().hex[:16].upper()}"


def resolve_sham_cash_qr_url(gateway_qr: Optional[str] = None) -> str:
    """Return merchant QR image URL; falls back to static account QR on the storefront."""
    if gateway_qr and (
        gateway_qr.startswith("http://")
        or gateway_qr.startswith("https://")
        or gateway_qr.startswith("data:")
    ):
        return gateway_qr
    base = settings.FRONTEND_URL.rstrip("/")
    return f"{base}{settings.SHAM_CASH_QR_IMAGE_PATH}"


def _build_signature(payload: dict[str, Any], secret: str) -> str:
    """HMAC-SHA256 over sorted key=value pairs (common gateway pattern)."""
    canonical = "&".join(f"{k}={payload[k]}" for k in sorted(payload.keys()) if payload[k] is not None)
    return hmac.new(secret.encode("utf-8"), canonical.encode("utf-8"), hashlib.sha256).hexdigest()


def verify_callback_signature(payload: dict[str, Any], signature: str) -> bool:
    if not settings.SHAM_CASH_SECRET_KEY:
        logger.warning("SHAM_CASH_SECRET_KEY not set — rejecting callback")
        return False
    verify_payload = {k: v for k, v in payload.items() if k != "signature"}
    expected = _build_signature(verify_payload, settings.SHAM_CASH_SECRET_KEY)
    return hmac.compare_digest(expected, signature)


async def initiate_sham_cash_payment(
    *,
    transaction_id: str,
    amount: float,
    customer_name: str,
    customer_phone: str,
    callback_url: str,
) -> dict[str, Any]:
    """
    Call Sham Cash merchant API to create a payment session.
    Falls back to mock response when SHAM_CASH_MOCK=true or credentials are missing.
    """
    if settings.SHAM_CASH_MOCK or not settings.SHAM_CASH_API_KEY:
        logger.info("Sham Cash mock mode — returning account QR for %s", transaction_id)
        qr_code_url = resolve_sham_cash_qr_url()
        return {
            "gateway_transaction_id": f"MOCK-{transaction_id}",
            "redirect_url": None,
            "qr_code": qr_code_url,
            "qr_code_url": qr_code_url,
            "raw": {"mock": True},
        }

    request_body = {
        "merchant_id": settings.SHAM_CASH_MERCHANT_ID,
        "invoice_id": transaction_id,
        "amount": round(amount, 2),
        "currency": settings.SHAM_CASH_CURRENCY,
        "customer_name": customer_name,
        "customer_phone": customer_phone,
        "callback_url": callback_url,
    }
    request_body["signature"] = _build_signature(request_body, settings.SHAM_CASH_SECRET_KEY)

    url = f"{settings.SHAM_CASH_API_BASE_URL.rstrip('/')}/payments/create"
    headers = {
        "Authorization": f"Bearer {settings.SHAM_CASH_API_KEY}",
        "Content-Type": "application/json",
        "X-Merchant-Id": settings.SHAM_CASH_MERCHANT_ID,
    }

    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(url, json=request_body, headers=headers)
        if response.status_code >= 400:
            logger.error("Sham Cash API error %s: %s", response.status_code, response.text)
            raise ShamCashError("فشل الاتصال ببوابة شام كاش")

        data = response.json()
        if data.get("status") == "error":
            raise ShamCashError(data.get("message", "فشل إنشاء عملية الدفع"))

        payment_data = data.get("data") or data
        gateway_qr = payment_data.get("qr_code") or payment_data.get("qr_image")
        qr_code_url = resolve_sham_cash_qr_url(gateway_qr)
        return {
            "gateway_transaction_id": payment_data.get("transaction_id") or payment_data.get("id"),
            "redirect_url": payment_data.get("redirect_url") or payment_data.get("payment_url"),
            "qr_code": qr_code_url,
            "qr_code_url": qr_code_url,
            "raw": data,
        }
