# Frontend Architecture — Bazaara Multi-Vendor Marketplace

## 1. High-Level Principles

1. **Feature-Oriented Modularity**: Code is grouped by domain (`auth`, `products`, `cart`, `wishlist`, `checkout`, `orders`, `seller`, `admin`, `account`, `ai-assistant`) with shared UI primitives in `src/components/ui/`.
2. **Adapter Pattern for Mock-to-Real Transition**: Presentation components never call `axios` or mock datasets directly.
   ```
   React Component / Page
           │
           ▼
   Feature Service (e.g. productService.js)
           │
           ▼
   Adapter Switch (src/services/adapters/serviceMode.js)
       ├── Mock Adapter (src/services/mock/*)
       └── Real API Adapter (src/services/api/*)
   ```
   Switching `VITE_DATA_MODE` between `mock`, `hybrid`, and `api` flips endpoints without rewriting UI code.
3. **Security Boundaries**:
   - Access tokens are kept **in memory only** (`tokenStore.js`), never `localStorage`.
   - Refresh tokens are **HttpOnly cookies** managed exclusively by the Express server (`withCredentials: true`).
   - Route guards (`ProtectedRoute`, `RoleBasedRoute`) improve UX only; backend authorization remains the true security boundary.
   - Mock auth explicitly uses a separate non-privileged demo session badge and warns that no real backend security or payment transaction is executed.

## 2. Folder Structure

```
frontend/src/
├── app/            # App.jsx, providers.jsx, router.jsx
├── components/
│   ├── ui/         # Reusable design-system primitives (Button, Input, Card, Badge, Modal, Table, Skeleton, etc.)
│   ├── common/     # Logo, PageMeta, ErrorBoundary, RatingStars, QuantitySelector, PriceDisplay
│   ├── navigation/ # Navbar, CategoryBar, Footer, MobileDrawer
│   └── products/   # ProductCard, ProductGrid, ProductQuickViewModal
├── config/         # env.js (centralized Vite env reading)
├── constants/      # categories, locations, indianStates, status styles, navigation links
├── features/
│   ├── auth/       # authSlice, authService, login/register/forgot/reset/verify-email/verify-otp pages
│   ├── products/   # productSlice, productService, listing/detail/search pages, filter sidebar
│   ├── cart/       # cartSlice, seller-grouped CartPage
│   ├── wishlist/   # wishlistSlice, WishlistPage
│   ├── checkout/   # Multi-step CheckoutPage & CheckoutSuccessPage (explicit mock payment states)
│   ├── orders/     # OrdersPage, OrderDetailPage, tracking timeline
│   ├── account/    # Profile, Addresses, Reviews, Settings, Security
│   ├── seller/     # Dashboard, Products, ProductForm, Inventory, Orders, Analytics, Reviews, Profile, Settings
│   ├── admin/      # Dashboard, Users, Sellers, Products, Orders, Categories, Payments, Analytics, Reports, Settings
│   ├── notifications/ # notificationSlice
│   └── ai-assistant/  # Isolated mock AI Shopping Assistant drawer + service interface
├── hooks/          # useDebounce, useMediaQuery, useTheme
├── layouts/        # MainLayout, AuthLayout, SellerLayout, AdminLayout
├── pages/          # HomePage, NotFoundPage, UnauthorizedPage, ServerErrorPage
├── routes/         # ProtectedRoute, RoleBasedRoute
├── services/
│   ├── api/        # axiosInstance, tokenStore, errorNormalizer
│   ├── adapters/   # dataMode config
│   └── mock/       # Indian e-commerce mock datasets + localStorage-backed mock store helpers
├── store/          # Redux store configuration & uiSlice
├── styles/         # tokens.css (CSS variables)
└── utils/          # formatters (INR ₹, dates), cn helper, validators
```

## 3. State Management (Redux Toolkit)

| Slice | Responsibility | Persistence |
| --- | --- | --- |
| `auth` | Active user, role, `accessToken` (in memory only via `tokenStore`), auth mode, session restoration | Demo session metadata only in `mock` mode (never refresh tokens or passwords) |
| `cart` | Cart items, saved-for-later items, seller grouping selectors, subtotal/discount/shipping/total | `localStorage` (`bazaara_cart_v1`) |
| `wishlist` | Saved product IDs and items | `localStorage` (`bazaara_wishlist_v1`) |
| `products` | Active catalog cache, filter/sort/search/pagination state, recently viewed | Recently viewed in `localStorage` |
| `notifications` | In-app notifications & unread count | Mock/session |
| `ui` | Theme (`light`/`dark`), delivery pincode/city, AI assistant drawer state, mobile nav state | Theme & pincode in `localStorage` |

## 4. Future Integration Points

- **Payments (Razorpay / Stripe)**: Checkout creates an explicit payment lifecycle state machine (`pending` → `processing` → `failed`/`cancelled`/`mock_confirmed`) without simulating a real bank charge.
- **Image Uploads (Cloudinary)**: Seller product form provides client-side type/size validation, local ObjectURL previews, primary image toggle, and reordering behind an upload boundary ready for signed Cloudinary uploads.
- **Real-Time Notifications (Socket.IO / WebSockets)**: Notification slice exposes `pushNotification` action and clean event handler boundary.
- **AI Commerce (`features/ai-assistant/`)**: Isolated chat interface with suggested prompts, product recommendation cards, typing indicators, and a clean `aiAssistantService.sendMessage()` interface ready for future LLM streaming.
