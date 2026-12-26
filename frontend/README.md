# Bazaara — Multi-Vendor E-Commerce Frontend

Modern, scalable, production-style React frontend for the Bazaara Multi-Vendor E-Commerce Platform (MERN stack). Built with an Indian marketplace context (INR `₹`, Indian cities/states, UPI payment UI, multi-seller cart grouping) and designed to progressively integrate with the existing Express + MongoDB backend.

## Tech Stack

- **Core**: React 19 (existing workspace template), Vite 8, JavaScript ES Modules
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) + CSS custom properties design tokens
- **Routing**: React Router DOM v7
- **State**: Redux Toolkit + React Redux
- **HTTP**: Axios (with in-memory bearer token & HttpOnly refresh-token interceptor queue)
- **Forms & Validation**: React Hook Form + Zod + `@hookform/resolvers`
- **Motion, Icons, Charts, Toasts, Dates**: Framer Motion, Lucide React, Recharts, Sonner, date-fns

> Note: Native React 19 metadata hoisting is used via `PageMeta` instead of `react-helmet-async` to avoid peer dependency conflicts.

## Quick Start

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

App runs at `http://localhost:5173`.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Express backend base URL |
| `VITE_DATA_MODE` | `mock` | `mock` (standalone), `hybrid`, or `api` |
| `VITE_APP_NAME` | `Bazaara` | Display brand name |
| `VITE_CURRENCY` | `INR` | Marketplace currency |
| `VITE_ENABLE_AI_ASSISTANT` | `true` | Toggle mock AI shopping assistant UI |

## Available Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Build production bundle
- `npm run lint` — Run ESLint
- `npm run preview` — Preview production build locally

## Demo Roles (Mock Mode)

When `VITE_DATA_MODE=mock`, the login page lets you quickly sign in with seeded mock accounts to explore all three portals:

- **Customer**: `aarav.sharma@example.in` / `Demo@1234`
- **Seller**: `seller@craftnest.in` / `Demo@1234`
- **Admin**: `admin@bazaara.in` / `Demo@1234`

> All mock flows (including checkout payment states, seller product image previews, and AI shopping assistant responses) are explicitly labeled as mock/demo implementations. No real payments, emails, Cloudinary uploads, or LLM calls are executed.

## Documentation

- [Frontend Architecture](docs/FRONTEND_ARCHITECTURE.md)
- [Backend API Integration Status](docs/API_INTEGRATION_STATUS.md)

## Backend Integrity

The existing `backend/` directory was inspected read-only and **not modified**.
