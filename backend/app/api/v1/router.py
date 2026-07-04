"""
API v1 router - combines all v1 endpoints.
"""
from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.users import router as users_router
from app.api.v1.products import router as products_router
from app.api.v1.stores import router as stores_router
from app.api.v1.payments import router as payments_router
from app.api.v1.notifications import router as notifications_router
from app.api.v1.favorites import router as favorites_router
from app.api.v1.admin import router as admin_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(products_router)
api_router.include_router(stores_router)
api_router.include_router(payments_router)
api_router.include_router(notifications_router)
api_router.include_router(favorites_router)
api_router.include_router(admin_router)
