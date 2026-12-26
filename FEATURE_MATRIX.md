# Feature Matrix

Statuses: `NOT STARTED` | `IN PROGRESS` | `IMPLEMENTED` | `TESTED` | `VERIFIED` | `BLOCKED` | `COMPLETED`

| Feature | Phase | Frontend | Backend | DB Model | External Service | Tests | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Design System & Layouts | 2 | IMPLEMENTED | N/A | N/A | None | Build/Lint | VERIFIED |
| Storefront (Home, List, Detail, Search) | 3 | IMPLEMENTED | TESTED | `Product`, `Category` | None | Backend + Build | IMPLEMENTED |
| Auth (Register, Login, Refresh, Logout, Reset, Verify Email) | 4 | IMPLEMENTED | TESTED | `User`, `RefreshToken` | SMTP (`BLOCKED` creds) | Automated | TESTED |
| OTP Verification | 4 | IMPLEMENTED (Mock) | NOT STARTED | — | SMS/SMTP (`BLOCKED`) | — | BLOCKED |
| Seller Dashboard & Product CRUD | 5–6 | IMPLEMENTED | TESTED (CRUD/Owner) | `Product` | Cloudinary (`BLOCKED`) | Automated | IMPLEMENTED |
| Categories CRUD | 6 | IMPLEMENTED | TESTED | `Category` | None | Automated | TESTED |
| Persistent Cart & Wishlist | 3 / 7 | IMPLEMENTED (Redux) | TESTED (Auth/API) | `Cart`, `Wishlist` | None | Automated | TESTED |
| Reviews & Ratings | 6 / 14 | IMPLEMENTED (Mock) | IMPLEMENTED | `Review` | None | Build | IMPLEMENTED |
| Coupons & GST Financial Calculator | 7 | Mock-ready | TESTED | `Coupon` | None | Automated | TESTED |
| Orders (Transactional Stock + Ownership) | 7 | Aligned (`orderService`) | TESTED | `Order`, `Product` | Live DB needed | Automated | TESTED |
| Multi-Vendor Suborders & Returns | 7 / 10 | UI Prep | NOT STARTED | — | Shipping API (`BLOCKED`) | — | NOT STARTED |
| Real Payment Gateway (Razorpay/Stripe) | 8 | Mock States Only | NOT STARTED | — | Gateway Keys (`BLOCKED`) | — | BLOCKED |
| Nodemailer SMTP & BullMQ Queues | 9 / 13 | N/A | Console/Test Stub | — | SMTP + Redis (`BLOCKED`) | — | BLOCKED |
| Admin Management & Audit Logs | 5 / 11 | IMPLEMENTED | TESTED | `AuditLog`, `User`, `Product`, `Order` | None | Automated | TESTED |
| Security Headers, Correlation IDs, Rate Limit | 11 | N/A | IMPLEMENTED | `AuditLog` | Redis store (future) | Build/Test | TESTED |
| AI Shopping Assistant | 14 | IMPLEMENTED (Mock) | NOT STARTED | — | LLM Provider (`BLOCKED`) | Lint/Build | BLOCKED |
| Docker & GitHub Actions CI | 15 | Dockerfile | Dockerfile | — | Cloud Host (`BLOCKED`) | Config Ready | IMPLEMENTED |
