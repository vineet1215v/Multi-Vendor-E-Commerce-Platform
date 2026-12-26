# Security Audit

## Controls Implemented
- **Passwords**: `bcrypt` cost 12 hashing, `select: false` on `User.password`.
- **JWT**: Separate `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`, explicit `HS256` allowlist, short-lived access token kept **in memory only** on frontend (`tokenStore.js`).
- **Refresh Cookies**: `httpOnly`, `sameSite: "lax"`, `secure` in production, `path: "/api/auth"`, SHA-256 hashed in MongoDB, atomic rotation + `familyId` reuse detection.
- **Session Revocation**: `resetUserPassword` invalidates all active refresh tokens.
- **IDOR / Ownership Guards**:
  - Product mutations enforce `existing.seller === req.user.userId` for sellers.
  - Seller analytics enforces `sellerId === req.user.userId` for sellers.
  - Orders strictly derive `customerId` from JWT and reject spoofed `customerId` (`strict()` Zod schema).
  - `GET /api/orders/:id` checks order ownership (unless `admin`).
  - `DELETE /api/reviews/:id` checks review ownership (unless `admin`).
- **Authoritative Pricing**: Cart & Order totals and GST/commission calculations are computed exclusively server-side.
- **HTTP Hardening**: Security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`, HSTS in prod), `1mb` JSON payload limit, request correlation IDs (`X-Request-Id`), in-memory rate limiters on `/api` (300/15m) and `/api/auth` (30/15m).
- **Test Route Isolation**: `/api/test/products` and `/api/test/relationships` mount only in `development`/`test`.
- **Audit Logging**: `AuditLog` records moderation actions without secrets or raw tokens.

## Open Security Items (Before Production Launch)
1. Replace in-memory rate limiter with Redis store for multi-instance deployment.
2. Add account lockout / failed-login counter on `User`.
3. Add CSRF protection token or double-submit pattern if `SameSite` changes to `none`.
4. Add real payment webhook HMAC signature verification once Razorpay/Stripe is wired.
5. Run `npm audit` and configure Dependabot / secret scanning in GitHub Actions.
