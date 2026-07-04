from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class CheckoutItem(BaseModel):
    product_id: int
    quantity: int = Field(ge=1)
    unit_price: float = Field(gt=0)


class ShamCashInitiateRequest(BaseModel):
    items: List[CheckoutItem] = Field(min_length=1)
    customer_name: str = Field(min_length=1, max_length=255)
    customer_phone: str = Field(min_length=10, max_length=50)
    customer_address: str = Field(min_length=1)
    notes: Optional[str] = None


class ShamCashInitiateResponse(BaseModel):
    transaction_id: str
    amount: float
    currency: str
    redirect_url: Optional[str] = None
    qr_code: Optional[str] = None
    qr_code_url: Optional[str] = None
    status: str = "pending"


class ShamCashCallbackPayload(BaseModel):
    transaction_id: str
    gateway_transaction_id: Optional[str] = None
    status: str
    amount: Optional[float] = None
    signature: str


class PaymentStatusResponse(BaseModel):
    transaction_id: str
    status: str
    amount: float
    currency: str
    redirect_url: Optional[str] = None
    qr_code: Optional[str] = None
    qr_code_url: Optional[str] = None
    paid_at: Optional[datetime] = None
    order_ids: List[int] = []
