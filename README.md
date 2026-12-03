# AARVITH Workforce Management System

Site Manager (19 screens) and Supervisor (11 screens) modules for shipyard workforce operations.

## Current Status: Phase 1 Foundation

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router, Axios, Firebase Auth client, Vitest + React Testing Library.
- **Backend**: FastAPI, Pydantic Settings, Firebase Admin verification & RBAC dependencies, Turso/SQLite-compatible schema (`backend/app/database/init.sql`), Pytest test suite.

## Setup

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### Backend
```bash
cd backend
cp .env.example .env
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```
