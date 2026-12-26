# Changelog

## 2026-12-26 — Integrated Fullstack Milestone
- **Frontend**: Built Bazaara multi-vendor UI (Customer, Auth, Seller, Admin, Mock AI Assistant), design system, Redux store, mock/real adapter layer, docs. Aligned `orderService.js` to drop spoofed `customerId` and use `GET /api/orders` / `GET /api/orders/:id`.
- **Backend Fixes**: Fixed `registerUser` (`normalizedEmail`, `sendVerificationEmail`), flattened `verifyEmailSchema`, revoked refresh tokens on password reset, removed duplicate unauthenticated product/order routes, added seller/customer ownership verification, protected `/api/seller/*`, added `/api/health`, gated test routes.
- **Backend New Modules**: Added `Category`, `Cart`, `Wishlist`, `Review`, `Coupon`, `AuditLog`, `financialCalculator.js` (GST/shipping/commission), `middlewares/security.js` (correlation ID, security headers, rate limiters), expanded `/api/admin/*`, graceful shutdown.
- **DevOps & Docs**: Added Dockerfiles, `docker-compose.yml`, GitHub Actions CI workflow, and unified root documentation suite.
