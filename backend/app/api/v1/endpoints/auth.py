from typing import Any
from fastapi import APIRouter, Depends
from app.core.security import get_current_user
from app.api.deps import get_current_site_manager, get_current_supervisor

router = APIRouter()


@router.get("/me")
async def read_current_user(
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    return current_user


@router.get("/site-manager-check")
async def verify_site_manager_role(
    current_user: dict[str, Any] = Depends(get_current_site_manager),
) -> dict[str, Any]:
    return {"authorized": True, "role": current_user.get("role")}


@router.get("/supervisor-check")
async def verify_supervisor_role(
    current_user: dict[str, Any] = Depends(get_current_supervisor),
) -> dict[str, Any]:
    return {"authorized": True, "role": current_user.get("role")}
