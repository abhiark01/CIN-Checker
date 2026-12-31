from collections.abc import Awaitable, Callable

from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.routing import APIRoute
from starlette.types import Message

from app.schemas.identifiers import MAX_BODY_BYTES, BatchRequest, BatchResponse
from app.services.batch_validator import validate_batch


class BatchRoute(APIRoute):
    """Limit this endpoint before JSON parsing, including chunked requests."""

    def get_route_handler(self) -> Callable[[Request], Awaitable[Response]]:
        handler = super().get_route_handler()

        async def limited(request: Request) -> Response:
            remaining = MAX_BODY_BYTES

            async def receive() -> Message:
                nonlocal remaining
                message = await request.receive()
                remaining -= len(message.get("body", b""))
                if remaining < 0:
                    raise HTTPException(413, "The JSON request body exceeds 128 KiB.")
                return message

            return await handler(Request(request.scope, receive))

        return limited


router = APIRouter(prefix="/identifiers", tags=["Identifiers"], route_class=BatchRoute)


@router.post(
    "/validate",
    response_model=BatchResponse,
    summary="Validate a list of CINs and LLPINs",
    responses={
        413: {"description": "JSON request body larger than 128 KiB."},
        422: {"description": "Invalid request, no identifiers, or more than 1,000 non-empty lines."},
    },
)
def validate_identifiers(body: BatchRequest) -> BatchResponse:
    """
    Paste one identifier per line in the JSON field `input`, for example
    `U01234MH2001PTC000123` and `AAA-1234` on separate lines.

    Blank lines are skipped. Each entry retains its original text and line number.
    Whitespace within a line is removed and ASCII letters are uppercased.
    Duplicate entries are processed independently. Invalid lines appear in the
    results with errors and do not fail the request.

    Checks CIN structure against the application's code lists and supports the
    common AAA-1234 LLPIN format. Historical variants may differ. Candidate
    types are inferred from the input. No registration, listing or active status
    is checked against a registry. Batch results are not saved to search history.
    """
    return validate_batch(body.input)
