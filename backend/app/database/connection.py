import sqlite3
from pathlib import Path
from typing import Any
from app.core.config import settings


def get_db_connection() -> Any:
    """
    Return a database connection.
    Uses libsql_client for remote Turso URLs (libsql:// or https://),
    or standard sqlite3 for local file/in-memory development.
    """
    db_url = settings.turso_database_url
    if db_url.startswith("libsql://") or db_url.startswith("https://"):
        try:
            import libsql_client  # type: ignore

            return libsql_client.create_client_sync(
                url=db_url,
                auth_token=settings.turso_auth_token or "",
            )
        except ImportError as exc:
            raise RuntimeError(
                "libsql-client must be installed to connect to remote Turso URLs"
            ) from exc

    local_path = db_url.removeprefix("file:")
    conn = sqlite3.connect(local_path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_local_schema(conn: Any) -> None:
    schema_path = Path(__file__).parent / "init.sql"
    sql = schema_path.read_text(encoding="utf-8")
    conn.executescript(sql)
    conn.commit()
