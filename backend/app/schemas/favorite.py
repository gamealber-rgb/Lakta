from typing import List

from pydantic import BaseModel, Field


class FavoritesSyncRequest(BaseModel):
    product_ids: List[int] = Field(default_factory=list)
