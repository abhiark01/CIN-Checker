from typing import Literal
from fastapi import APIRouter
from pydantic import BaseModel
from sqlalchemy import select
from app.db.session import engine

router = APIRouter()


class Health(BaseModel):
    status: Literal["ok"]
    database: Literal["connected"]


@router.get("/health")
def health() -> Health:
    with engine.connect() as connection:
        connection.execute(select(1))
    return Health(status="ok", database="connected")
