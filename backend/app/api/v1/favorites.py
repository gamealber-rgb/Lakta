"""Sync user favorites for server-side price-drop notifications."""
from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.favorite import UserFavorite
from app.models.user import User
from app.schemas.favorite import FavoritesSyncRequest

router = APIRouter(prefix="/favorites", tags=["Favorites"])


@router.put("/sync", status_code=status.HTTP_204_NO_CONTENT)
def sync_favorites(
    body: FavoritesSyncRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Session = Depends(get_db),
):
    product_ids = list(dict.fromkeys(body.product_ids))

    db.query(UserFavorite).filter(UserFavorite.user_id == current_user.id).delete()

    for product_id in product_ids:
        db.add(UserFavorite(user_id=current_user.id, product_id=product_id))

    db.commit()
    return None
