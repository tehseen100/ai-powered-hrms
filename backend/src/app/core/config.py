from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL
from sqlalchemy.engine import make_url


class Settings(BaseSettings):
    app_name: str = "AI-Powered HRMS"
    app_env: str = "development"
    debug: bool = False

    # Select either local PostgreSQL or Neon.
    db_provider: Literal["local", "neon"] = "local"

    # Existing local PostgreSQL configuration.
    db_host: str = "localhost"
    db_port: int = 5432
    db_name: str = "hrms_db"
    db_user: str = "postgres"
    db_password: SecretStr

    # Neon application and migration connection strings.
    neon_pooled_database_url: SecretStr | None = None
    neon_direct_database_url: SecretStr | None = None

    jwt_secret_key: SecretStr
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @staticmethod
    def normalize_neon_url(connection_url: SecretStr) -> str:
        """Configure a Neon URL for SQLAlchemy with psycopg 3."""
        url = make_url(connection_url.get_secret_value())

        if url.drivername in {"postgres", "postgresql"}:
            url = url.set(drivername="postgresql+psycopg")
        elif url.drivername != "postgresql+psycopg":
            raise ValueError("Unsupported PostgreSQL driver.")

        query = dict(url.query)
        query.setdefault("sslmode", "require")

        return url.set(query=query).render_as_string(hide_password=False)

    @property
    def db_url(self) -> str:
        """Return the application database connection URL."""
        if self.db_provider == "neon":
            if self.neon_pooled_database_url is None:
                raise ValueError(
                    "NEON_POOLED_DATABASE_URL is required when DB_PROVIDER=neon."
                )

            return self.normalize_neon_url(self.neon_pooled_database_url)

        return URL.create(
            drivername="postgresql+psycopg",
            username=self.db_user,
            password=self.db_password.get_secret_value(),
            host=self.db_host,
            port=self.db_port,
            database=self.db_name,
        ).render_as_string(hide_password=False)

    @property
    def migration_db_url(self) -> str:
        """Return the direct database URL for Alembic migrations."""
        if self.db_provider == "neon":
            if self.neon_direct_database_url is None:
                raise ValueError(
                    "NEON_DIRECT_DATABASE_URL is required when DB_PROVIDER=neon."
                )

            return self.normalize_neon_url(self.neon_direct_database_url)

        return self.db_url

    # Local Ollama configuration.
    ollama_base_url: str = "http://localhost:11434"
    ollama_embedding_model: str = "nomic-embed-text:latest"
    ollama_chat_model: str = "qwen3:0.6b"
    ollama_timeout_seconds: float = 180.0
    ollama_embedding_batch_size: int = 8


settings = Settings()
