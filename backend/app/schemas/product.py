from pydantic import BaseModel, Field, model_validator
from typing import Optional, Literal, List
from datetime import datetime

VARIANT_CATEGORIES = {"ملابس"}


class ProductColorOption(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    hex: Optional[str] = Field(default=None, max_length=7)


class ProductBase(BaseModel):
    name: str
    price: float
    image: str
    category: str
    description: Optional[str] = None
    original_price: Optional[float] = None
    has_warranty: bool = False
    warranty_period: Optional[int] = None
    warranty_unit: Optional[Literal["months", "years"]] = None
    available_sizes: Optional[List[str]] = None
    available_colors: Optional[List[ProductColorOption]] = None
    material: Optional[str] = Field(default=None, max_length=255)
    in_stock: bool = True
    store_id: Optional[int] = None

    @model_validator(mode="after")
    def validate_pricing_and_warranty(self) -> "ProductBase":
        if self.original_price is not None and self.original_price <= self.price:
            raise ValueError("original_price must be greater than price (sale price)")
        if self.has_warranty:
            if not self.warranty_period or self.warranty_period < 1:
                raise ValueError("warranty_period is required when has_warranty is true")
            if self.warranty_unit not in ("months", "years"):
                raise ValueError("warranty_unit must be 'months' or 'years'")
        else:
            self.warranty_period = None
            self.warranty_unit = None

        if self.available_sizes is not None:
            cleaned = [s.strip() for s in self.available_sizes if s and s.strip()]
            self.available_sizes = cleaned or None

        if self.available_colors is not None:
            self.available_colors = self.available_colors or None

        if self.category not in VARIANT_CATEGORIES:
            self.available_sizes = None
            self.available_colors = None
            self.material = None

        return self


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    price: Optional[float] = None
    image: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    original_price: Optional[float] = None
    has_warranty: Optional[bool] = None
    warranty_period: Optional[int] = None
    warranty_unit: Optional[Literal["months", "years"]] = None
    available_sizes: Optional[List[str]] = None
    available_colors: Optional[List[ProductColorOption]] = None
    in_stock: Optional[bool] = None
    material: Optional[str] = Field(default=None, max_length=255)
    store_id: Optional[int] = None

    @model_validator(mode="after")
    def validate_pricing_and_warranty(self) -> "ProductUpdate":
        if self.original_price is not None and self.price is not None:
            if self.original_price <= self.price:
                raise ValueError("original_price must be greater than price (sale price)")
        if self.has_warranty is True:
            if not self.warranty_period or self.warranty_period < 1:
                raise ValueError("warranty_period is required when has_warranty is true")
            if self.warranty_unit not in ("months", "years"):
                raise ValueError("warranty_unit must be 'months' or 'years'")
        if self.has_warranty is False:
            self.warranty_period = None
            self.warranty_unit = None

        if self.available_sizes is not None:
            cleaned = [s.strip() for s in self.available_sizes if s and s.strip()]
            self.available_sizes = cleaned or None

        if self.category is not None and self.category not in VARIANT_CATEGORIES:
            self.available_sizes = None
            self.available_colors = None
            self.material = None

        return self


class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class OrderCreate(BaseModel):
    product_id: int
    quantity: int = 1
    total_price: float


class OrderResponse(BaseModel):
    id: int
    user_id: int
    product_id: int
    quantity: int
    total_price: float
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class PopularProductResponse(ProductResponse):
    view_count: int

    class Config:
        from_attributes = True


class BestSellingProductResponse(ProductResponse):
    order_count: int

    class Config:
        from_attributes = True
