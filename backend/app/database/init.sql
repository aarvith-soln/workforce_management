PRAGMA foreign_keys = ON;

-- ============================================================
-- ORGANIZATIONS & SITES
-- ============================================================
CREATE TABLE IF NOT EXISTS organizations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    address TEXT,
    contact_email TEXT,
    timezone TEXT NOT NULL DEFAULT 'Asia/Singapore',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sites (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT,
    location TEXT,
    geo_lat REAL,
    geo_lng REAL,
    timezone TEXT NOT NULL DEFAULT 'Asia/Singapore',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- USERS, ROLES, SITE ASSIGNMENTS & GRANULAR PERMISSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    firebase_uid TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL,
    display_name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'site_manager', 'supervisor')),
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (organization_id, email)
);

CREATE TABLE IF NOT EXISTS user_site_assignments (
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME,
    PRIMARY KEY (user_id, site_id)
);

CREATE TABLE IF NOT EXISTS permissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    site_id TEXT REFERENCES sites(id) ON DELETE CASCADE,
    permission_code TEXT NOT NULL,
    granted_by TEXT REFERENCES users(id),
    granted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME,
    UNIQUE (user_id, site_id, permission_code)
);

-- ============================================================
-- EMPLOYEES & QR TOKEN REGISTRY (hashed only — no raw tokens)
-- ============================================================
CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    employee_code TEXT NOT NULL,
    full_name TEXT NOT NULL,
    designation TEXT,
    team_name TEXT,
    contact_phone TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    profile_photo_url TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'terminated')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (organization_id, employee_code)
);

CREATE TABLE IF NOT EXISTS qr_token_registry (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    revoked_at DATETIME,
    revoked_reason TEXT
);

CREATE TABLE IF NOT EXISTS employee_site_assignments (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    started_at DATE NOT NULL,
    ended_at DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (employee_id, site_id, started_at)
);

-- ============================================================
-- SHIFT DEFINITIONS & SCHEDULED SHIFTS (supports multi-shift)
-- ============================================================
CREATE TABLE IF NOT EXISTS shift_templates (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    break_duration_minutes INTEGER NOT NULL DEFAULT 60,
    is_night_shift INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS worker_shift_schedules (
    id TEXT PRIMARY KEY,
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    shift_template_id TEXT NOT NULL REFERENCES shift_templates(id),
    effective_from DATE NOT NULL,
    effective_until DATE,
    days_of_week TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scheduled_shifts (
    id TEXT PRIMARY KEY,
    worker_shift_schedule_id TEXT NOT NULL REFERENCES worker_shift_schedules(id) ON DELETE CASCADE,
    employee_id TEXT NOT NULL REFERENCES employees(id),
    site_id TEXT NOT NULL REFERENCES sites(id),
    shift_template_id TEXT NOT NULL REFERENCES shift_templates(id),
    shift_date DATE NOT NULL,
    expected_start DATETIME,
    expected_end DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (employee_id, site_id, shift_date, shift_template_id)
);

-- ============================================================
-- RAW ATTENDANCE EVENTS (immutable) & ATTENDANCE SESSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS attendance_events (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id TEXT REFERENCES employees(id),
    site_id TEXT NOT NULL REFERENCES sites(id),
    scheduled_shift_id TEXT REFERENCES scheduled_shifts(id),
    event_type TEXT NOT NULL CHECK (event_type IN ('check_in', 'check_out')),
    scanned_by TEXT NOT NULL REFERENCES users(id),
    scanned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_valid INTEGER NOT NULL DEFAULT 0,
    is_duplicate INTEGER NOT NULL DEFAULT 0,
    rejection_reason TEXT,
    device_info TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance_sessions (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id TEXT NOT NULL REFERENCES employees(id),
    site_id TEXT NOT NULL REFERENCES sites(id),
    scheduled_shift_id TEXT REFERENCES scheduled_shifts(id),
    session_date DATE NOT NULL,
    check_in_event_id TEXT REFERENCES attendance_events(id),
    check_out_event_id TEXT REFERENCES attendance_events(id),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (
        status IN ('pending', 'present', 'absent', 'late', 'early_leave', 'half_day', 'on_leave', 'no_show', 'open')
    ),
    computed_hours REAL,
    verified_by TEXT REFERENCES users(id),
    verified_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (employee_id, site_id, session_date, scheduled_shift_id)
);

CREATE TABLE IF NOT EXISTS attendance_exceptions (
    id TEXT PRIMARY KEY,
    attendance_event_id TEXT REFERENCES attendance_events(id),
    attendance_session_id TEXT REFERENCES attendance_sessions(id),
    employee_id TEXT REFERENCES employees(id),
    site_id TEXT NOT NULL REFERENCES sites(id),
    exception_type TEXT NOT NULL CHECK (
        exception_type IN ('missing_check_in', 'missing_check_out', 'duplicate_scan', 'invalid_scan', 'wrong_site', 'revoked_qr')
    ),
    description TEXT,
    reported_by TEXT NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'rejected')),
    resolved_by TEXT REFERENCES users(id),
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance_correction_requests (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id TEXT NOT NULL REFERENCES employees(id),
    site_id TEXT NOT NULL REFERENCES sites(id),
    attendance_session_id TEXT REFERENCES attendance_sessions(id),
    attendance_event_id TEXT REFERENCES attendance_events(id),
    original_status TEXT,
    requested_status TEXT NOT NULL CHECK (
        requested_status IN ('present', 'absent', 'late', 'early_leave', 'half_day', 'on_leave')
    ),
    original_check_in_event_id TEXT,
    original_check_out_event_id TEXT,
    requested_check_in DATETIME,
    requested_check_out DATETIME,
    reason TEXT NOT NULL,
    requested_by TEXT NOT NULL REFERENCES users(id),
    requester_role TEXT NOT NULL,
    reviewed_by TEXT REFERENCES users(id),
    reviewer_role TEXT,
    decision TEXT CHECK (decision IN ('approved', 'rejected')),
    review_note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    reviewed_at DATETIME,
    CHECK (requested_by != reviewed_by OR reviewed_by IS NULL)
);

-- ============================================================
-- LEAVE REQUESTS
-- ============================================================
CREATE TABLE IF NOT EXISTS leave_requests (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id TEXT NOT NULL REFERENCES employees(id),
    site_id TEXT NOT NULL REFERENCES sites(id),
    request_type TEXT NOT NULL CHECK (request_type IN ('annual', 'medical', 'unpaid', 'emergency', 'other')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    attachment_url TEXT,
    requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    reviewed_by TEXT REFERENCES users(id),
    reviewed_at DATETIME,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
    review_note TEXT
);

-- ============================================================
-- TASKS, EVIDENCE & SITE ISSUE REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'on_hold', 'cancelled')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
    assigned_by TEXT NOT NULL REFERENCES users(id),
    assigned_to TEXT REFERENCES users(id),
    start_date DATE,
    due_date DATE,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS task_assignees (
    task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME,
    PRIMARY KEY (task_id, employee_id)
);

CREATE TABLE IF NOT EXISTS evidence_uploads (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    uploader_id TEXT NOT NULL REFERENCES users(id),
    entity_type TEXT NOT NULL CHECK (entity_type IN ('task', 'issue', 'attendance_correction', 'leave_request')),
    entity_id TEXT NOT NULL,
    file_url TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size_bytes INTEGER NOT NULL,
    thumbnail_url TEXT,
    description TEXT,
    uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS site_issue_reports (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    site_id TEXT NOT NULL REFERENCES sites(id),
    reported_by TEXT NOT NULL REFERENCES users(id),
    issue_type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
    resolved_by TEXT REFERENCES users(id),
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- VEHICLES, DRIVERS & TRANSPORT
-- ============================================================
CREATE TABLE IF NOT EXISTS vehicles (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    registration_number TEXT NOT NULL,
    vehicle_type TEXT,
    capacity INTEGER,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'retired')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS drivers (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    employee_id TEXT REFERENCES employees(id),
    full_name TEXT NOT NULL,
    license_number TEXT,
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'inactive')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transport_routes (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    route_name TEXT NOT NULL,
    pickup_location TEXT,
    pickup_geo_lat REAL,
    pickup_geo_lng REAL,
    destination_site_id TEXT REFERENCES sites(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transport_assignments (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    route_id TEXT NOT NULL REFERENCES transport_routes(id),
    vehicle_id TEXT NOT NULL REFERENCES vehicles(id),
    driver_id TEXT REFERENCES drivers(id),
    site_id TEXT NOT NULL REFERENCES sites(id),
    shift_date DATE NOT NULL,
    departure_time DATETIME,
    estimated_arrival DATETIME,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'in_transit', 'completed', 'cancelled')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS transport_passengers (
    transport_assignment_id TEXT NOT NULL REFERENCES transport_assignments(id) ON DELETE CASCADE,
    employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
    picked_up_at DATETIME,
    dropped_off_at DATETIME,
    PRIMARY KEY (transport_assignment_id, employee_id)
);

-- ============================================================
-- NOTIFICATIONS & AUDIT LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT,
    notification_type TEXT NOT NULL DEFAULT 'general' CHECK (
        notification_type IN ('general', 'attendance', 'leave', 'task', 'alert', 'system')
    ),
    is_read INTEGER NOT NULL DEFAULT 0,
    action_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    organization_id TEXT REFERENCES organizations(id),
    user_id TEXT,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    old_value TEXT,
    new_value TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_qr_token_hash ON qr_token_registry(token_hash, is_active);
CREATE INDEX IF NOT EXISTS idx_att_events_employee ON attendance_events(employee_id, scanned_at);
CREATE INDEX IF NOT EXISTS idx_att_events_site ON attendance_events(site_id, scanned_at);
CREATE INDEX IF NOT EXISTS idx_att_events_shift ON attendance_events(scheduled_shift_id);
CREATE INDEX IF NOT EXISTS idx_att_sessions_lookup ON attendance_sessions(employee_id, session_date, site_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_site_status ON leave_requests(site_id, status);
CREATE INDEX IF NOT EXISTS idx_notifications_inbox ON notifications(user_id, is_read, created_at DESC);
