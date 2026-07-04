"""add payment transactions and checkout fields on orders

Revision ID: add_payment_transactions
Revises: add_store_owner_id
Create Date: 2026-06-03

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "add_payment_transactions"
down_revision: Union[str, None] = "add_store_owner_id"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "payment_transactions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("transaction_id", sa.String(length=64), nullable=False),
        sa.Column("gateway_transaction_id", sa.String(length=128), nullable=True),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("amount", sa.Float(), nullable=False),
        sa.Column("currency", sa.String(length=10), server_default="SYP", nullable=False),
        sa.Column("status", sa.String(length=32), server_default="pending", nullable=False),
        sa.Column("payment_method", sa.String(length=32), server_default="sham_cash", nullable=False),
        sa.Column("items_json", sa.Text(), nullable=False),
        sa.Column("customer_name", sa.String(length=255), nullable=False),
        sa.Column("customer_phone", sa.String(length=50), nullable=False),
        sa.Column("customer_address", sa.Text(), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("redirect_url", sa.Text(), nullable=True),
        sa.Column("qr_code", sa.Text(), nullable=True),
        sa.Column("gateway_payload", sa.Text(), nullable=True),
        sa.Column("callback_verified", sa.Boolean(), server_default="false", nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=True),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.Column("paid_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_payment_transactions_id", "payment_transactions", ["id"], unique=False)
    op.create_index("ix_payment_transactions_transaction_id", "payment_transactions", ["transaction_id"], unique=True)
    op.create_index("ix_payment_transactions_gateway_transaction_id", "payment_transactions", ["gateway_transaction_id"], unique=False)
    op.create_index("ix_payment_transactions_status", "payment_transactions", ["status"], unique=False)

    op.add_column("orders", sa.Column("payment_method", sa.String(length=50), server_default="cod", nullable=False))
    op.add_column("orders", sa.Column("checkout_reference", sa.String(length=64), nullable=True))
    op.create_index("ix_orders_checkout_reference", "orders", ["checkout_reference"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_orders_checkout_reference", table_name="orders")
    op.drop_column("orders", "checkout_reference")
    op.drop_column("orders", "payment_method")
    op.drop_index("ix_payment_transactions_status", table_name="payment_transactions")
    op.drop_index("ix_payment_transactions_gateway_transaction_id", table_name="payment_transactions")
    op.drop_index("ix_payment_transactions_transaction_id", table_name="payment_transactions")
    op.drop_index("ix_payment_transactions_id", table_name="payment_transactions")
    op.drop_table("payment_transactions")
