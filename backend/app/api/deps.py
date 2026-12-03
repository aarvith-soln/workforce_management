from typing import Any
from fastapi import Depends
from app.core.exceptions import ForbiddenError
from app.core.security import get_current_user


def require_role(*allowed_roles: str):
    def checker(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
        if user.get("role") not in allowed_roles:
            raise ForbiddenError("Insufficient role permissions")
        return user

    return checker


def require_site_access(site_id: str, user: dict[str, Any]) -> None:
    assigned_sites = user.get("assigned_site_ids", [])
    if user.get("role") != "admin" and site_id not in assigned_sites:
        raise ForbiddenError("Access denied for this site")


def require_leave_permission(permission_flag: str):
    def checker(user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
        if user.get("role") == "admin":
            return user
        perms = user.get("permissions", {})
        if not perms.get(permission_flag, False):
            raise ForbiddenError(f"Missing required permission: {permission_flag}")
        return user

    return checker


get_current_site_manager = require_role("site_manager")
get_current_supervisor = require_role("supervisor")
get_site_manager_or_supervisor = require_role("site_manager", "supervisor")
