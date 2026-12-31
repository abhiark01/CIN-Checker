from collections.abc import Iterator
from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from app.core.config import settings

engine = create_engine(str(settings.database_url), pool_pre_ping=True, pool_timeout=5,
                       connect_args={"connect_timeout": 4}, hide_parameters=True)


def get_session() -> Iterator[Session]:
    with Session(engine, expire_on_commit=False) as session:
        yield session
