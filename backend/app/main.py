from uuid import UUID

import jwt
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes.admin import router as admin_router
from app.api.routes.auth import router as auth_router
from app.api.routes.chat import router as chat_router
from app.api.routes.conversations import router as conversations_router
from app.api.routes.folders import router as folders_router
from app.api.routes.health import router as health_router
from app.api.routes.retrieval import router as retrieval_router
from app.api.routes.sources import router as sources_router
from app.core.config import settings
from app.core.security import decode_access_token
from app.database.session import SessionLocal
from app.models import User


app = FastAPI(
    title=settings.app_name,
    version="0.9.0",
    description=(
        "Local RAG technical support chatbot with strict guardrails, "
        "source citations, chat organization, multi-source ingestion, "
        "Ollama generation, and PostgreSQL pgvector retrieval."
    ),
)


# Allow the React development frontend to access the FastAPI backend.
# Both localhost and 127.0.0.1 are included because browsers treat them
# as different origins.
allowed_origins = {
    settings.frontend_url.rstrip("/"),
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
}

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(allowed_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def authentication_middleware(request: Request, call_next):
    """
    Protect application API routes while allowing public routes,
    authentication routes, health checks, and browser CORS preflight
    requests.
    """

    path = request.url.path

    # CORS preflight requests do not contain the Bearer token.
    # They must reach CORSMiddleware instead of returning 401.
    if request.method == "OPTIONS":
        return await call_next(request)

    public_paths = {
        "/",
        "/docs",
        "/openapi.json",
        "/redoc",
    }

    if (
        not path.startswith("/api")
        or path in public_paths
        or path.startswith("/api/health")
        or path.startswith("/api/auth")
    ):
        return await call_next(request)

    authorization = request.headers.get("Authorization", "")

    if not authorization.startswith("Bearer "):
        return JSONResponse(
            status_code=401,
            content={"detail": "Authentication required."},
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = authorization.removeprefix("Bearer ").strip()

    if not token:
        return JSONResponse(
            status_code=401,
            content={"detail": "Authentication required."},
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = decode_access_token(token)

        subject = payload.get("sub")
        if not subject:
            raise ValueError("Token subject is missing.")

        user_id = UUID(str(subject))

        with SessionLocal() as db:
            user = db.get(User, user_id)

            if user is None or not user.is_active:
                raise ValueError("User is unavailable or inactive.")

    except (jwt.PyJWTError, ValueError, TypeError):
        return JSONResponse(
            status_code=401,
            content={"detail": "Invalid or expired access token."},
            headers={"WWW-Authenticate": "Bearer"},
        )

    return await call_next(request)


app.include_router(health_router, prefix="/api")
app.include_router(auth_router, prefix="/api")
app.include_router(admin_router, prefix="/api")
app.include_router(sources_router, prefix="/api")
app.include_router(retrieval_router, prefix="/api")
app.include_router(chat_router, prefix="/api")
app.include_router(conversations_router, prefix="/api")
app.include_router(folders_router, prefix="/api")


@app.get("/")
def root() -> dict[str, str]:
    return {
        "message": f"{settings.app_name} backend is running.",
        "docs": "/docs",
    }