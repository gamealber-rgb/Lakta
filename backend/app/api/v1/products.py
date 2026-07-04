from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from app.database import get_db
from app.models.product import Product, ProductView, Order
from app.schemas.product import (
    ProductResponse,
    ProductCreate,
    ProductUpdate,
    PopularProductResponse,
    BestSellingProductResponse,
    OrderCreate,
    OrderResponse,
)
from app.core.dependencies import get_current_user, get_admin_user
from app.models.user import User
from app.models.store import Store
from app.core.permissions import get_product_or_403, is_store_owner
from app.services.notifications import notify_order_created
from typing import Annotated

router = APIRouter(prefix="/products", tags=["products"])


def _validate_store_access(db: Session, user: User, store_id: Optional[int]) -> None:
    if store_id is None:
        return
    store = db.query(Store).filter(Store.id == store_id).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    if is_store_owner(user) and store.owner_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized for this store")


class CategoryResponse:
    id: int
    name: str
    slug: str
    productCount: int


@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    """Get all categories with product counts"""
    # Define the category mapping with Arabic names and slugs
    category_mapping = {
        'إلكترونيات': 'electronics',
        'ملابس': 'clothing',
        'منزل': 'home',
        'رياضة': 'sports',
        'أكسسوارات': 'accessories',
        'أخرى': 'other',
    }
    
    # Query products grouped by category
    category_counts = db.query(
        Product.category,
        func.count(Product.id).label('count')
    ).group_by(Product.category).all()
    
    # Build the response with real counts
    categories = []
    category_dict = {row.category: row.count for row in category_counts}
    
    for idx, (name, slug) in enumerate(category_mapping.items(), start=1):
        categories.append({
            'id': idx,
            'name': name,
            'slug': slug,
            'productCount': category_dict.get(name, 0)
        })
    
    return categories


@router.get("", response_model=List[ProductResponse])
def get_products(
    skip: int = 0,
    limit: int = 100,
    store_id: Optional[int] = Query(None),
    category: Optional[List[str]] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Get all products with optional store, category, and search filters"""
    query = db.query(Product)

    # Filter by store_id if provided
    if store_id:
        query = query.filter(Product.store_id == store_id)

    # Filter by one or more categories if provided
    if category:
        query = query.filter(Product.category.in_(category))

    # Search by product name if provided
    if search:
        query = query.filter(Product.name.ilike(f"%{search}%"))

    products = query.offset(skip).limit(limit).all()
    return products


@router.get("/popular", response_model=List[PopularProductResponse])
def get_popular_products(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get most popular products based on view count"""
    popular_products = (
        db.query(
            Product,
            func.count(ProductView.id).label('view_count')
        )
        .outerjoin(ProductView, Product.id == ProductView.product_id)
        .group_by(Product.id)
        .order_by(func.count(ProductView.id).desc())
        .limit(limit)
        .all()
    )

    result = []
    for product, view_count in popular_products:
        result.append({
            'id': product.id,
            'name': product.name,
            'price': product.price,
            'image': product.image,
            'category': product.category,
            'description': product.description,
            'original_price': product.original_price,
            'has_warranty': product.has_warranty,
            'warranty_period': product.warranty_period,
            'warranty_unit': product.warranty_unit,
            'available_sizes': product.available_sizes,
            'available_colors': product.available_colors,
            'material': product.material,
            'in_stock': product.in_stock,
            'store_id': product.store_id,
            'created_at': product.created_at,
            'updated_at': product.updated_at,
            'view_count': view_count,
        })
    
    return result


@router.get("/best-selling", response_model=List[BestSellingProductResponse])
def get_best_selling_products(
    limit: int = 10,
    db: Session = Depends(get_db)
):
    """Get best selling products based on completed orders"""
    best_selling = (
        db.query(
            Product,
            func.count(Order.id).label('order_count')
        )
        .outerjoin(Order, Product.id == Order.product_id)
        .filter(Order.status == 'completed')
        .group_by(Product.id)
        .order_by(func.count(Order.id).desc())
        .limit(limit)
        .all()
    )

    result = []
    for product, order_count in best_selling:
        result.append({
            'id': product.id,
            'name': product.name,
            'price': product.price,
            'image': product.image,
            'category': product.category,
            'description': product.description,
            'original_price': product.original_price,
            'has_warranty': product.has_warranty,
            'warranty_period': product.warranty_period,
            'warranty_unit': product.warranty_unit,
            'available_sizes': product.available_sizes,
            'available_colors': product.available_colors,
            'material': product.material,
            'in_stock': product.in_stock,
            'store_id': product.store_id,
            'created_at': product.created_at,
            'updated_at': product.updated_at,
            'order_count': order_count,
        })
    
    return result


@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get a single product by ID"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    product: ProductCreate,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    """Create a product (admin / store owner — requires Bearer token)."""
    _validate_store_access(db, current_user, product.store_id)
    db_product = Product(**product.model_dump())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product: ProductUpdate,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    """Update a product (admin / store owner — requires Bearer token)."""
    db_product = get_product_or_403(db, product_id, current_user)
    update_data = product.model_dump(exclude_unset=True)
    if "store_id" in update_data:
        _validate_store_access(db, current_user, update_data["store_id"])
    for key, value in update_data.items():
        setattr(db_product, key, value)
    db.commit()
    db.refresh(db_product)
    return db_product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: int,
    current_user: Annotated[User, Depends(get_admin_user)],
    db: Session = Depends(get_db),
):
    """Delete a product (admin / store owner — requires Bearer token)."""
    db_product = get_product_or_403(db, product_id, current_user)
    db.delete(db_product)
    db.commit()
    return None


@router.post("/{product_id}/view", status_code=status.HTTP_204_NO_CONTENT)
def track_product_view(
    product_id: int,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    """Track a product view"""
    # Check if product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Record the view
    view = ProductView(
        product_id=product_id,
        user_id=current_user.id
    )
    db.add(view)
    db.commit()
    return None


@router.post("/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    order: OrderCreate,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db)
):
    """Create a new order (completed purchase)"""
    # Check if product exists
    product = db.query(Product).filter(Product.id == order.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Create the order
    db_order = Order(
        user_id=current_user.id,
        product_id=order.product_id,
        quantity=order.quantity,
        total_price=order.total_price,
        status='completed'
    )
    db.add(db_order)
    db.flush()
    notify_order_created(
        db,
        user_id=current_user.id,
        order_id=db_order.id,
        product_name=product.name,
        total_price=order.total_price,
        product_id=product.id,
    )
    db.commit()
    db.refresh(db_order)
    
    return db_order
