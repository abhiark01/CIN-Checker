"""Persist structural checks in PostgreSQL."""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB

revision = "001_history"
down_revision = None


def upgrade():
    op.create_table(
        "search_history",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("cin", sa.String(128), nullable=False),
        sa.Column("validation_status", sa.String(32), nullable=False),
        sa.Column("validation_message", sa.Text, nullable=False),
        sa.Column("extracted_components", JSONB),
        sa.Column("searched_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_history_recent", "search_history", ["searched_at", "id"])


def downgrade():
    op.drop_table("search_history")
