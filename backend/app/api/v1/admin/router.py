"""Admin API router — combines all admin sub-routers."""
from fastapi import APIRouter
from app.api.v1.admin import dashboard, users, stores, products, orders, upload, export

router = APIRouter(prefix="/admin", tags=["Admin"])

router.include_router(dashboard.router)
router.include_router(users.router)
router.include_router(stores.router)
router.include_router(products.router)
router.include_router(orders.router)
router.include_router(upload.router)
router.include_router(export.router)
