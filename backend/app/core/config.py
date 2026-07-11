from functools import lru_cache
from pathlib import Path
from urllib.parse import quote_plus

from pydantic_settings import BaseSettings, SettingsConfigDict


BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_ROOT = BACKEND_DIR.parent
ENV_FILE = PROJECT_ROOT / ".env"


class Settings(BaseSettings):
    app_name: str = "LocalSupport AI Studio"
    app_env: str = "development"
    app_host: str = "127.0.0.1"
    app_port: int = 8000
    frontend_url: str = "http://localhost:5173"

    database_host: str = "localhost"
    database_port: int = 5432
    database_name: str = "local_support_ai"
    database_user: str = "postgres"
    database_password: str = ""

    ollama_base_url: str = "http://localhost:11434"
    ollama_chat_model: str = "llama3.2:3b"
    ollama_embedding_model: str = "nomic-embed-text"

    chunk_size: int = 800
    chunk_overlap: int = 120
    retrieval_top_k: int = 5
    min_similarity_score: float = 0.35

    max_upload_mb: int = 20
    allowed_file_types: str = "pdf,txt,md,png,jpg,jpeg"

    jwt_secret_key: str = "CHANGE-ME-before-production"
    jwt_algorithm: str = "HS256"
    access_token_minutes: int = 480
    allow_public_registration: bool = True

    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def database_url(self) -> str:
        encoded_password = quote_plus(self.database_password)

        return (
            f"postgresql+psycopg://{self.database_user}:"
            f"{encoded_password}@{self.database_host}:"
            f"{self.database_port}/{self.database_name}"
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()