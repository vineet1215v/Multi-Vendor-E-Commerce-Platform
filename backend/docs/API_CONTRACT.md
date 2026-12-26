# Backend API Contract

- **Base URL**: `http://localhost:5000`
- **Success Envelope**: `{ "success": true, "message": "...", "data": ..., "meta?": {} }`
- **Error Envelope**: `{ "success": false, "message": "...", "errors?": [{ "field": "...", "message": "..." }] }`

## Health

| Method | Endpoint | Auth | Response |
| --- | --- | --- | --- |
| GET | `/` | Public | `200` API running message |
| GET | `/api/health` | Public | `200` `{ success, status: "ok", environment, timestamp }` |

## Authentication (`/api/auth`)

| Method | Endpoint | Auth | Request Body | Success Response | Errors |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | `{ name, email, password }` | `201` `{ user: { _id, name, email, role, isEmailVerified } }` | `400`, `409` |
| POST | `/api/auth/login` | Public | `{ email, password }` | `200` `{ user, accessToken }` + HttpOnly `refreshToken` cookie | `400`, `401` |
| GET | `/api/auth/me` | Bearer | — | `200` `{ user: { _id, name, email, role } }` | `401`, `404` |
| POST | `/api/auth/refresh` | Cookie | `refreshToken` cookie | `200` `{ accessToken }` + rotated cookie | `401` |
| POST | `/api/auth/logout` | Cookie (optional) | `refreshToken` cookie | `200` clears cookie & revokes record | — |
| POST | `/api/auth/forgot-password` | Public | `{ email }` | `200` generic non-enumerating message | `400` |
| POST | `/api/auth/reset-password` | Public | `{ token, newPassword }` | `200` revokes active refresh sessions | `400` |
| POST | `/api/auth/verify-email` | Public | `{ token }` *(fixed flat body schema)* | `200` `{ _id, email, isEmailVerified }` | `400` |

## Users (`/api/users`)

| Method | Endpoint | Auth | Role | Response |
| --- | --- | --- | --- | --- |
| GET | `/api/users/profile` | Bearer | Any | `200` `{ user: { userId, role } }` |

## Products (`/api/products`)

| Method | Endpoint | Auth | Role / Ownership | Request / Query | Response |
| --- | --- | --- | --- | --- | --- |
| GET | `/api/products` | Public | — | `search, category, minPrice, maxPrice, sort (price_asc|price_desc|newest), page (1), limit (1..100)` | `200` `data: Product[]`, `meta: { totalProducts, currentPage, totalPages, limit }` |
| GET | `/api/products/search` | Public | — | `search, category, brand, minPrice, maxPrice, sort` | `200` `data: Product[]`, `meta: { count }` |
| GET | `/api/products/:id` | Public | — | 24-hex ObjectId | `200` `data: Product` |
| GET | `/api/products/seller/:sellerId/analytics` | Bearer | `seller` (own `sellerId` only) / `admin` | 24-hex `sellerId` | `200` `{ totalProducts, totalStock, averagePrice, minimumPrice, maximumPrice }` |
| POST | `/api/products` | Bearer | `seller` (owner forced to `req.user.userId`) / `admin` | `{ name, description, price, discountedPrice?, category, stock, sku (ABC-1234), seller, brand?, colors?, sizes?, dimensions? }` | `201` `data: Product` |
| PUT | `/api/products/:id` | Bearer | `seller` (owner only) / `admin` | Partial product fields | `200` `data: Product` |
| PATCH | `/api/products/:id` | Bearer | `seller` (owner only) / `admin` | Partial product fields (no `seller`) | `200` `data: Product` |
| DELETE | `/api/products/:id` | Bearer | `seller` (owner only) / `admin` | 24-hex ObjectId | `200` `data: Product` |

## Orders (`/api/orders`)

| Method | Endpoint | Auth | Role / Ownership | Request Body | Response |
| --- | --- | --- | --- | --- | --- |
| POST | `/api/orders` | Bearer | `customer` (`customer` derived from JWT) | `{ items: [{ productId, quantity (1..100) }] }` | `201` `data: Order` (`409` on insufficient stock) |
| GET | `/api/orders` | Bearer | `customer` (own orders) / `admin` (all) | — | `200` `data: Order[]`, `meta: { count }` |
| GET | `/api/orders/:id` | Bearer | `customer` (owner only) / `admin` | 24-hex ObjectId | `200` `data: Order` (`403` otherwise) |

## Seller & Admin Portals

| Method | Endpoint | Auth | Role | Notes |
| --- | --- | --- | --- | --- |
| GET | `/api/seller/dashboard` | Bearer | `seller`, `admin` | Returns `{ sellerId, role }` (stub) |
| GET | `/api/seller/products` | Bearer | `seller`, `admin` | Stub directing to `/api/products` |
| GET | `/api/admin/dashboard` | Bearer | `admin` | Stub welcome message |

## Development / Test-Only Routes

Mounted **only** when `NODE_ENV` is `development` or `test`:
- `/api/test/products`
- `/api/test/relationships`
