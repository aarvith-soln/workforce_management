import sqlite3
import httpx
import pytest
from app.core.security import get_current_user
from app.database.connection import init_local_schema
from app.main import create_app


@pytest.mark.asyncio
async def test_health_endpoint():
    app = create_app()
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        response = await client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_unauthenticated_auth_me_rejected():
    app = create_app()
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        response = await client.get("/api/v1/auth/me")
    assert response.status_code == 401


@pytest.mark.asyncio
async def test_role_guard_blocks_supervisor_from_site_manager_endpoint():
    app = create_app()
    app.dependency_overrides[get_current_user] = lambda: {
        "uid": "sup-1",
        "email": "sup@example.com",
        "role": "supervisor",
        "assigned_site_ids": ["site_1"],
        "permissions": {
            "can_view_leave": True,
            "can_approve_leave": False,
            "can_reject_leave": False,
            "can_request_correction": True,
        },
    }
    async with httpx.AsyncClient(
        transport=httpx.ASGITransport(app=app), base_url="http://test"
    ) as client:
        res_sm = await client.get("/api/v1/auth/site-manager-check")
        res_sup = await client.get("/api/v1/auth/supervisor-check")

    assert res_sm.status_code == 403
    assert res_sup.status_code == 200
    assert res_sup.json()["authorized"] is True


def test_init_sql_schema_creates_all_tables_in_sqlite():
    conn = sqlite3.connect(":memory:")
    conn.execute("PRAGMA foreign_keys = ON;")
    init_local_schema(conn)

    tables = {
        row[0]
        for row in conn.execute(
            "SELECT name FROM sqlite_master WHERE type='table'"
        ).fetchall()
    }
    expected = {
        "organizations",
        "sites",
        "users",
        "user_site_assignments",
        "permissions",
        "employees",
        "qr_token_registry",
        "employee_site_assignments",
        "shift_templates",
        "worker_shift_schedules",
        "scheduled_shifts",
        "attendance_events",
        "attendance_sessions",
        "attendance_exceptions",
        "attendance_correction_requests",
        "leave_requests",
        "tasks",
        "task_assignees",
        "evidence_uploads",
        "site_issue_reports",
        "vehicles",
        "drivers",
        "transport_routes",
        "transport_assignments",
        "transport_passengers",
        "notifications",
        "audit_logs",
    }
    assert expected.issubset(tables)
