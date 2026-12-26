# Deployment Guide

## Local Development (Without Docker)
1. Backend: `cd backend && npm install && cp .env.example .env && npm run dev`
2. Frontend: `cd frontend && npm install && cp .env.example .env && npm run dev`

## Local / Staging via Docker Compose
1. Ensure `backend/.env` is populated with valid MongoDB Atlas URI and strong JWT secrets.
2. Run: `docker compose up --build`
3. Frontend: `http://localhost:5173` • Backend Health: `http://localhost:5000/api/health`

## CI Pipeline
GitHub Actions (`.github/workflows/ci.yml`) runs:
- Backend: `npm ci` → `npm test` (`NODE_ENV=test`)
- Frontend: `npm ci` → `npm run lint` → `npm run build`
