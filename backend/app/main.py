import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError
from app.api.v1.endpoints import cin, health, identifiers
from app.core.config import settings

app = FastAPI(title="CIN Checker", version="1.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.frontend_origins.split(","),
                   allow_methods=["GET", "POST"], allow_headers=["Content-Type"])
for router in (health.router, cin.router, identifiers.router):
    app.include_router(router, prefix="/api/v1")


@app.exception_handler(SQLAlchemyError)
async def database_error(request: Request, exc: SQLAlchemyError):
    logging.getLogger("uvicorn.error").error("Database failure on %s (%s)",
                                            request.url.path, type(exc).__name__)
    return JSONResponse(status_code=503, content={"detail": "Database unavailable. Try again later."})
