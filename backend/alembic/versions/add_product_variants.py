"""add product variant fields (sizes, colors, material)

Revision ID: add_product_variants
Revises: add_product_warranty
Create Date: 2026-06-18

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "add_product_variants"
down_revision: Union[str, None] = "add_product_warranty"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("products", sa.Column("available_sizes", sa.JSON(), nullable=True))
    op.add_column("products", sa.Column("available_colors", sa.JSON(), nullable=True))
    op.add_column("products", sa.Column("material", sa.String(length=255), nullable=True))


def downgrade() -> None:
    op.drop_column("products", "material")
    op.drop_column("products", "available_colors")
    op.drop_column("products", "available_sizes")
