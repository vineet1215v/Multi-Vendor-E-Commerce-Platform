# Backend API Integration Status

This inventory was verified by inspecting the actual source code in `backend/` (read-only; no backend files were modified).

- **Backend Base URL**: `http://localhost:5000/api`
- **Auth Mechanism**: Short-lived JWT Access Token (`Authorization: Bearer <token>`) + HttpOnly `refreshToken` cookie (`path: "/api/auth"`, `sameSite: "lax"`, `httpOnly: true`).
- **CORS**: Allows `process.env.FRONTEND_URL` or `http://localhost:5173` with `credentials: true`.
- **Standard Success Envelope**: `{ success: true, message, data, meta? }`
- **Standard Error Envelope**: `{ success: false, message, errors?: [{ field, message }] }`

---

## 1. Authentication (`/api/auth`)

| Endpoint | Method | Backend Status | Request Shape | Response Shape | Frontend Integration | Notes / Backend Findings |
| --- | --- | --- | --- | --- | --- | --- |
| `/api/auth/register` | POST | Implemented (Bug) | `{ name, email, password }` (strict Zod) | `201`: `{ success, message, data: { user: { _id, name, email, role } } }` | Mock / Real Adapter | `authService.js` line 37 references undefined `normalizedEmail` and unimported `sendVerificationEmail`. Mock adapter handles registration cleanly. |
| `/api/auth/login` | POST | Implemented | `{ email, password }` | `200`: `{ success, message, data: { user: { _id, name, email, role }, accessToken } }` + Set-Cookie `refreshToken` | Mock / Real Adapter | Ready for live integration when backend DB is running. |
| `/api/auth/me` | GET | Implemented | Header: `Authorization: Bearer <token>` | `200`: `{ success, message, data: { user: { _id, name, email, role } } }` | Mock / Real Adapter | Used for session restoration. |
| `/api/auth/refresh` | POST | Implemented | Cookie: `refreshToken` (`withCredentials: true`) | `200`: `{ success, message, data: { accessToken } }` + rotated cookie | Mock / Real Adapter | Wired inside Axios response interceptor with refresh lock/queue. |
| `/api/auth/logout` | POST | Implemented | Cookie: `refreshToken` | `200`: `{ success, message }` + clears cookie | Mock / Real Adapter | Clears in-memory access token and Redux auth state. |
| `/api/auth/forgot-password` | POST | Implemented | `{ email }` | `200`: `{ success, message }` (generic non-enumerating) | Mock / Real Adapter | Ready; email delivery depends on backend `emailService.js`. |
| `/api/auth/reset-password` | POST | Implemented | `{ token, newPassword }` | `200`: `{ success, message }` | Mock / Real Adapter | Token extracted from `?token=` query parameter. |
| `/api/auth/verify-email` | POST | Implemented (Schema mismatch) | Expected by validator: `{ body: { token } }`; controller reads `req.body.token` | `200`: `{ success, message, data: { _id, email, isEmailVerified } }` | Mock / Real Adapter | `verifyEmailSchema` in `backend/validators/authValidator.js` wraps `body: z.object({ token })`, while `validate(schema, "body")` parses `req.body`. Flagged for backend fix before live switch. |
| `/api/auth/verify-otp` | POST | Not Available | — | — | Mock Only | OTP UI implemented with mock adapter. |

## 2. Products (`/api/products`)

| Endpoint | Method | Backend Status | Request Shape | Response Shape | Frontend Integration | Notes / Backend Findings |
| --- | --- | --- | --- | --- | --- | --- |
| `/api/products` | GET | Implemented | Query: `search, category, minPrice, maxPrice, sort (price_asc|price_desc|newest), page (1), limit (10..100)` | `200`: `{ success, message, data: Product[], meta: { totalProducts, currentPage, totalPages, limit } }` | Mock / Real Adapter | Only returns `isActive: true`. Populates `seller` (`name, email`). |
| `/api/products/search` | GET | Implemented | Query: `search, category, brand, minPrice, maxPrice, sort` | `200`: `{ success, message, data: Product[], meta: { count } }` | Mock / Real Adapter | Note: `rating`, `availability`, `discount` filters are client/mock-side until added to backend. |
| `/api/products/:id` | GET | Implemented | Param: 24-hex Mongo ID | `200`: `{ success, data: Product }` | Mock / Real Adapter | Returns populated `seller`. |
| `/api/products` | POST | Implemented (Duplicate route) | `{ name, description, price, discountedPrice?, category, stock, sku (ABC-1234), seller (24-hex), brand?, colors?, sizes?, dimensions? }` | `201`: `{ success, message, data: Product }` | Mock / Real Adapter | `productRoutes.js` declares unauthenticated `POST /` before the `authMiddleware` + `authorize("seller", "admin")` one. |
| `/api/products/:id` | PUT / PATCH | Implemented (Duplicate route) | Partial product fields (without `seller`) | `200`: `{ success, message, data: Product }` | Mock / Real Adapter | Same duplicate registration caveat on `PATCH /:id`. |
| `/api/products/:id` | DELETE | Implemented (Duplicate route) | Param: 24-hex Mongo ID | `200`: `{ success, message, data: Product }` | Mock / Real Adapter | Same duplicate registration caveat on `DELETE /:id`. |
| `/api/products/seller/:sellerId/analytics` | GET | Implemented | Param: 24-hex `sellerId` | `200`: `{ success, data: { totalProducts, totalStock, averagePrice, minimumPrice, maximumPrice } }` | Mock / Real Adapter | Aggregation pipeline for seller inventory summary. |

## 3. Orders (`/api/orders`)

| Endpoint | Method | Backend Status | Request Shape | Response Shape | Frontend Integration | Notes / Backend Findings |
| --- | --- | --- | --- | --- | --- | --- |
| `/api/orders` | POST | Implemented (Duplicate route) | `{ customerId, items: [{ productId, quantity }] }` | `201`: `{ success, message, data: Order }` | Mock / Real Adapter | Transactional stock decrement. Duplicate unauthenticated `POST /` registered before protected `POST /`. |
| `/api/orders`, `/api/orders/:id` | GET | Not Available | — | — | Mock Only | Customer/seller/admin order listing and tracking use mock adapter. |

## 4. Users, Seller & Admin

| Endpoint | Method | Backend Status | Notes | Frontend Integration |
| --- | --- | --- | --- | --- |
| `/api/users/profile` | GET | Implemented | Auth required; returns `{ user: { userId, role } }` | Real/Mock Adapter |
| `/api/seller/dashboard` | GET | Stub | Returns `{ message: "Seller dashboard" }`; no auth middleware | Mock Only |
| `/api/seller/products` | GET | Stub | Returns `{ message: "Seller products" }`; no auth middleware | Mock Only |
| `/api/admin/dashboard` | GET | Stub | Auth + `admin` role required; returns welcome message | Mock Only |
| Categories, Reviews, Wishlist, Cart, Addresses, Payments, Notifications, AI Assistant | * | Not Available | Not yet implemented in backend | Mock Only |
