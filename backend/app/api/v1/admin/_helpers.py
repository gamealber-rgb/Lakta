"""Shared helpers for admin routes."""
from app.models.store import Store
from app.schemas.store import StoreResponse


def store_to_response(store: Store) -> StoreResponse:
    return StoreResponse(
        id=store.id,
        name=store.name,
        slug=store.slug,
        description=store.description,
        logo=store.logo,
        banner=store.banner,
        phone=store.phone,
        email=store.email,
        address=store.address,
        owner_id=store.owner_id,
        is_active=bool(store.is_active),
        created_at=store.created_at,
        updated_at=store.updated_at,
    )
