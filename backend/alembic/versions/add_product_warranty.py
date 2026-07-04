"""add product warranty fields

Revision ID: add_product_warranty
Revises: add_payment_transactions
Create Date: 2026-06-18

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "add_product_warranty"
down_revision: Union[str, None] = "fix_orders_payment_columns"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "products",
        sa.Column("has_warranty", sa.Boolean(), nullable=False, server_default=sa.false()),
    )
    op.add_column("products", sa.Column("warranty_period", sa.Integer(), nullable=True))
    op.add_column("products", sa.Column("warranty_unit", sa.String(length=10), nullable=True))


def downgrade() -> None:
    op.drop_column("products", "warranty_unit")
    op.drop_column("products", "warranty_period")
    op.drop_column("products", "has_warranty")
