"""Schemas for admin API endpoints."""
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel
from app.schemas.user import UserRole, UserResponse
from app.schemas.product import PopularProductResponse, BestSellingProductResponse


class SalesDayItem(BaseModel):
    date: str
    revenue: float
    orders: int


class CategoryCount(BaseModel):
    category: str
    count: int


class DashboardStats(BaseModel):
    users_count: int
    active_stores_count: int
    products_count: int
    orders_count: int
    total_revenue: float
    popular_products: List[PopularProductResponse]
    best_selling_products: List[BestSellingProductResponse]
    sales_by_day: List[SalesDayItem] = []
    category_breakdown: List[CategoryCount] = []


class OrderUserBrief(BaseModel):
    id: int
    name: str
    email: str

    model_config = {"from_attributes": True}


class OrderProductBrief(BaseModel):
    id: int
    name: str
    price: float
    store_id: Optional[int] = None

    model_config = {"from_attributes": True}


class AdminOrderResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    quantity: int
    total_price: float
    status: str
    created_at: datetime
    user: Optional[OrderUserBrief] = None
    product: Optional[OrderProductBrief] = None

    model_config = {"from_attributes": True}


class AdminOrderUpdate(BaseModel):
    status: str


class MallOwnerUserResponse(BaseModel):
    """Limited user info for mall_owner."""
    id: int
    name: str
    role: UserRole
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}
