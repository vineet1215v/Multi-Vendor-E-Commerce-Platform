# Backend Architecture

## 1. Pattern: Layered Modular Monolith

```
Request
  │
  ▼
Express Middleware (CORS, express.json 1mb limit, morgan, cookie-parser)
  │
  ▼
Route (authMiddleware → authorize(...roles) → validate(zodSchema))
  │
  ▼
Controller (thin HTTP orchestration + ownership checks)
  │
  ▼
Service (business logic, transactions, atomic stock updates)
  │
  ▼
Model (Mongoose schema, indexes, validation)
  │
  ▼
MongoDB Atlas
```

## 2. Folder Responsibilities

- `config/` — MongoDB connection (`database.js`), Swagger spec (`swagger.js`), env demo (`env.js`).
- `routes/` — REST endpoint definitions, auth/RBAC/validation middleware chains.
- `middlewares/` — `authMiddleware.js`, `roleMiddleware.js`, `validate.js`, `errorHandler.js`, `notFound.js`, `requestLogger.js`.
- `controllers/` — Request extraction, ownership verification, response formatting (`apiResponse.js`).
- `services/` — Core domain logic (`authService`, `productService`, `orderService`, `emailService`, `inventoryService`, `notificationService`).
- `models/` — `User`, `Product`, `Order`, `RefreshToken`.
- `validators/` — Zod schemas for body, query, and route params.
- `utils/` — `AppError`, `apiResponse`, `tokenUtils`, `cookieUtils`, `resetTokenUtils`, `verificationTokenUtils`, `logger`.
- `events/` — Internal EventEmitter bus (`orderEvents.js`).
- `tests/` — Automated HTTP route & security tests (`node --test`).

## 3. Authentication & Authorization Model

- **Access Token**: Short-lived HS256 JWT (`Authorization: Bearer <token>`), minimal payload (`{ role, sub }`).
- **Refresh Token**: Long-lived HS256 JWT stored in HttpOnly cookie (`path: "/api/auth"`, `sameSite: "lax"`, `secure` in production). Hashed with SHA-256 in MongoDB (`RefreshToken`) with `familyId` rotation and reuse detection.
- **Password Reset**: Raw token sent via email preview (SHA-256 hash stored with 15-min expiry); resetting password revokes all active refresh tokens for the user.
- **RBAC vs Ownership**:
  - `authorize("seller", "admin")` checks role only.
  - Controllers explicitly verify resource ownership (`existing.seller === req.user.userId` for sellers; `order.customer === req.user.userId` for customers; `sellerId === req.user.userId` for seller analytics).

## 4. Transactional Order Safety

`orderService.placeOrder()` runs inside a MongoDB session transaction:
1. Atomically decrements `Product.stock` using `{ _id, isActive: true, stock: { $gte: quantity } }`.
2. Computes authoritative unit price server-side (`discountedPrice` when valid and `< price`, else `price`).
3. Creates the `Order` document with immutable `productName` and `priceAtPurchase` snapshots.
4. Aborts atomically on insufficient stock or failure, preventing overselling.

## 5. Future Microservice Boundaries

Current module boundaries map cleanly to future services: `auth`, `users`, `catalog/products`, `inventory`, `orders`, `payments`, and `notifications`. Keep as a modular monolith until traffic or team size justifies extraction.
