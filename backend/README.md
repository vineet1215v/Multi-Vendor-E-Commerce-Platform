# Multi-Vendor E-Commerce Platform — Backend API

Production-style modular monolith backend built with Node.js (v22), Express 5, MongoDB Atlas, Mongoose 9, ES Modules, JWT + HttpOnly refresh cookie rotation, and Zod validation.

## Tech Stack

- **Runtime & Framework**: Node.js (ES Modules), Express 5
- **Database**: MongoDB Atlas, Mongoose 9
- **Security & Auth**: `bcrypt`, `jsonwebtoken` (HS256 explicit allowlist), HttpOnly refresh cookie rotation with family reuse detection, SHA-256 hashed tokens
- **Validation & Docs**: Zod 4, Swagger (`swagger-jsdoc` / `swagger-ui-express`)
- **Testing**: Node built-in test runner (`node --test`)

## Quick Start

```bash
cd backend
npm install
cp .env.example .env
# Fill MONGODB_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET in .env
npm run dev
```

- Server: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`
- Swagger UI: `http://localhost:5000/api-docs`

## Available Scripts

- `npm run dev` — Start development server with Nodemon
- `npm start` — Start production server (`node server.js`)
- `npm test` — Run automated API & security test suite (`node --test`)

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Contract](docs/API_CONTRACT.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Implementation Status & Audit](docs/IMPLEMENTATION_STATUS.md)

## Frontend Compatibility

The React frontend in `../frontend/` is untouched by backend work and consumes the standard response envelope `{ success, message, data, meta? }` and error envelope `{ success: false, message, errors? }`.
