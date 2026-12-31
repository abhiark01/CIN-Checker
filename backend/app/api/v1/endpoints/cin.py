from typing import Annotated
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session
from app.db.session import get_session
from app.models.search_history import SearchHistory as Row
from app.schemas.cin import CheckRequest, History, Search, Statistics, Status
from app.services.cin_validator import validate_cin

router = APIRouter(prefix="/cin")
Database = Annotated[Session, Depends(get_session)]


@router.post("/validate", response_model=Search)
def validate(body: CheckRequest, db: Database):
    result = validate_cin(body.cin)
    row = Row(**result.model_dump(mode="json"))
    db.add(row)
    db.flush()
    response = Search.model_validate(row)
    db.commit()
    return response


@router.get("/history", response_model=History)
def history(db: Database, page: int = Query(1, ge=1, le=100000000),
            page_size: int = Query(10, ge=1, le=100)):
    query = select(Row).order_by(Row.searched_at.desc(), Row.id.desc())
    items = db.scalars(query.offset((page - 1) * page_size).limit(page_size)).all()
    return History(items=items, total=db.scalar(select(func.count()).select_from(Row)),
                   page=page, page_size=page_size)


@router.get("/statistics", response_model=Statistics)
def statistics(db: Database):
    invalid = func.count().filter(Row.validation_status == Status.INVALID_FORMAT)
    total, failures = db.execute(select(func.count(), invalid).select_from(Row)).one()
    return Statistics(total=total, valid=total - failures, invalid=failures)
