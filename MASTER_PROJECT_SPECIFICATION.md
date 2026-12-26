# Master Project Specification — Bazaara Multi-Vendor E-Commerce Platform

Full-stack MERN marketplace supporting **Customer**, **Seller**, and **Administrator** roles with Indian commerce defaults (`INR ₹`, GST calculation, Indian states/PIN codes, UPI-ready checkout).

## Architecture Overview

- **Frontend (`frontend/`)**: React 19, Vite 8, Tailwind CSS v4, React Router v7, Redux Toolkit, Axios (in-memory bearer + HttpOnly refresh cookie), React Hook Form + Zod, Framer Motion, Lucide, Recharts, Sonner.
- **Backend (`backend/`)**: Node.js 22 (ES Modules), Express 5, MongoDB Atlas, Mongoose 9, JWT (`HS256`), `bcrypt`, Zod 4, Swagger/OpenAPI, correlation IDs, security headers, rate limiting, audit logging.
- **DevOps**: Dockerfiles (`frontend/`, `backend/`), `docker-compose.yml`, GitHub Actions CI (`.github/workflows/ci.yml`).

## Detailed Docs
- [Feature Matrix](FEATURE_MATRIX.md)
- [Implementation Status](IMPLEMENTATION_STATUS.md)
- [Security Audit](SECURITY_AUDIT.md)
- [Environment Variables](ENVIRONMENT_VARIABLES.md)
- [Deployment Guide](DEPLOYMENT_GUIDE.md)
- [Production Readiness](PRODUCTION_READINESS.md)
- [Changelog](CHANGELOG.md)
- [Backend API Contract](backend/docs/API_CONTRACT.md)
- [Frontend Architecture](frontend/docs/FRONTEND_ARCHITECTURE.md)
