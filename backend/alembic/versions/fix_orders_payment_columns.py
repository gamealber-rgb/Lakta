"""add missing payment columns to orders table

Revision ID: fix_orders_payment_columns
Revises: add_payment_transactions
Create Date: 2026-06-14

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "fix_orders_payment_columns"
down_revision: Union[str, None] = "add_payment_transactions"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    columns = {col["name"] for col in inspector.get_columns("orders")}

    if "payment_method" not in columns:
        op.add_column(
            "orders",
            sa.Column("payment_method", sa.String(length=50), server_default="cod", nullable=False),
        )
    if "checkout_reference" not in columns:
        op.add_column("orders", sa.Column("checkout_reference", sa.String(length=64), nullable=True))
        op.create_index("ix_orders_checkout_reference", "orders", ["checkout_reference"], unique=False)


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    columns = {col["name"] for col in inspector.get_columns("orders")}

    if "checkout_reference" in columns:
        op.drop_index("ix_orders_checkout_reference", table_name="orders")
        op.drop_column("orders", "checkout_reference")
    if "payment_method" in columns:
        op.drop_column("orders", "payment_method")
