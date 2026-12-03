from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "AARVITH Workforce Management API"
    debug: bool = False
    allow_dev_auth_stub: bool = False
    cors_origins: list[str] = ["http://localhost:5173"]

    # Turso / libSQL
    turso_database_url: str = "file:./aarvith_wms_dev.db"
    turso_auth_token: str | None = None

    # Firebase
    firebase_project_id: str = ""
    firebase_credentials_path: str | None = None

    # Cloudinary (Phase 2+ evidence uploads)
    cloudinary_cloud_name: str | None = None
    cloudinary_api_key: str | None = None
    cloudinary_api_secret: str | None = None

    # Configurable operational limits
    max_evidence_size_mb: int = 10
    allowed_evidence_extensions: list[str] = ["jpg", "jpeg", "png", "webp", "pdf"]
    duplicate_scan_window_seconds: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
