from datetime import datetime
from sqlalchemy import DateTime, Index, String, Text, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column
from app.db.base import Base


class SearchHistory(Base):
    __tablename__ = "search_history"
    __table_args__ = (Index("ix_history_recent", "searched_at", "id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    cin: Mapped[str] = mapped_column(String(128))
    validation_status: Mapped[str] = mapped_column(String(32))
    validation_message: Mapped[str] = mapped_column(Text)
    extracted_components: Mapped[dict | None] = mapped_column(JSONB(none_as_null=True))
    searched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
