"""add owner_id to stores

Revision ID: add_store_owner_id
Revises: abc123456789
Create Date: 2026-05-16

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "add_store_owner_id"
down_revision: Union[str, None] = "abc123456789"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("stores", sa.Column("owner_id", sa.Integer(), nullable=True))
    op.create_foreign_key(
        "fk_stores_owner_id_users",
        "stores",
        "users",
        ["owner_id"],
        ["id"],
        ondelete="SET NULL",
    )
    op.create_index("ix_stores_owner_id", "stores", ["owner_id"])


def downgrade() -> None:
    op.drop_index("ix_stores_owner_id", table_name="stores")
    op.drop_constraint("fk_stores_owner_id_users", "stores", type_="foreignkey")
    op.drop_column("stores", "owner_id")
