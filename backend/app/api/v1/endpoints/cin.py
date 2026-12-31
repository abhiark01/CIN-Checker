from datetime import UTC, datetime

from fastapi import APIRouter

from app.schemas.cin import CheckRequest, Search
from app.services.cin_validator import validate_cin

router = APIRouter(prefix="/cin")


@router.post("/validate", response_model=Search)
def validate(body: CheckRequest) -> Search:
    """Validate without saving a search. The timestamp records when validation ran."""
    result = validate_cin(body.cin)
    return Search(**result.model_dump(), id=None, searched_at=datetime.now(UTC))
