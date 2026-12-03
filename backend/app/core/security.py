from typing import Any
import firebase_admin
from firebase_admin import auth, credentials
from fastapi import Depends, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from app.core.config import settings
from app.core.exceptions import UnauthorizedError

_firebase_initialized = False


def init_firebase() -> None:
    global _firebase_initialized
    if _firebase_initialized or firebase_admin._apps:
        _firebase_initialized = True
        return

    if settings.firebase_credentials_path:
        cred = credentials.Certificate(settings.firebase_credentials_path)
        firebase_admin.initialize_app(cred)
        _firebase_initialized = True
    elif settings.firebase_project_id:
        firebase_admin.initialize_app(options={"projectId": settings.firebase_project_id})
        _firebase_initialized = True


security_scheme = HTTPBearer(auto_error=False)


async def verify_firebase_token(
    creds: HTTPAuthorizationCredentials | None = Security(security_scheme),
) -> dict[str, Any]:
    if creds is None or not creds.credentials:
        raise UnauthorizedError("Missing Bearer token")

    init_firebase()
    if not firebase_admin._apps:
        raise UnauthorizedError("Firebase Authentication is not configured on the server")

    try:
        decoded = auth.verify_id_token(creds.credentials)
        return decoded
    except Exception as exc:
        raise UnauthorizedError("Invalid or expired Firebase token") from exc


async def get_current_user(
    token_data: dict[str, Any] = Depends(verify_firebase_token),
) -> dict[str, Any]:
    # Phase 5 will look up the verified firebase_uid in Turso `users` and `user_site_assignments`
    return {
        "uid": token_data["uid"],
        "email": token_data.get("email"),
        "role": None,
        "assigned_site_ids": [],
        "permissions": {
            "can_view_leave": False,
            "can_approve_leave": False,
            "can_reject_leave": False,
            "can_request_correction": False,
        },
    }
