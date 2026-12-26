# Database Schema Inventory (`ecommerce`)

## Implemented Collections

### 1. `users` (`backend/models/User.js`)
- `name`: String (required, trimmed)
- `email`: String (required, unique, lowercase, trimmed)
- `password`: String (required, min 8, `select: false`, bcrypt cost 12 in pre-save hook)
- `role`: Enum `["customer", "seller", "admin"]` (default `"customer"`)
- `isEmailVerified`: Boolean (default `false`)
- `passwordResetTokenHash`: String (`select: false`)
- `passwordResetExpires`: Date (`select: false`)
- `emailVerificationTokenHash`: String (`select: false`)
- `emailVerificationExpires`: Date (`select: false`)
- `timestamps`: `createdAt`, `updatedAt`

### 2. `products` (`backend/models/Product.js`)
- `name`, `description`, `price` (> 0), `discountedPrice` (< `price`), `category`, `stock` (int >= 0), `sku` (unique, `^[A-Z]{3}-[0-9]{4}$`)
- `seller`: ObjectId ref `User` (required)
- `brand`, `colors[]`, `sizes[]` (`XS..XXL`), `dimensions { length, width, height }`
- `status`: Enum `["active", "draft", "archived"]` (default `"draft"`)
- `isActive`: Boolean (default `true`)
- **Indexes**: `{ price: 1 }`, `{ category: 1, price: 1 }`, `{ seller: 1, createdAt: -1 }`, text index `{ name, description }`, unique `{ sku: 1 }`.

### 3. `orders` (`backend/models/Order.js`)
- `customer`: ObjectId ref `User` (required)
- `items[]`: embedded snapshots `{ product (ObjectId), productName, quantity (>=1), priceAtPurchase (>=0) }`
- `totalAmount`: Number (>= 0, server-computed)
- `status`: Enum `["pending", "confirmed", "shipped", "delivered", "cancelled"]` (default `"pending"`)
- `timestamps`: `createdAt`, `updatedAt`

### 4. `refreshtokens` (`backend/models/RefreshToken.js`)
- `user`: ObjectId ref `User`
- `tokenHash`: String (unique SHA-256 hash)
- `familyId`: String (token family for reuse detection)
- `expiresAt`: Date (TTL index `{ expireAfterSeconds: 0 }`)
- `revokedAt`: Date | null

## Planned Collections (Not Yet Implemented)
- `categories`, `carts`, `wishlists`, `payments`, `reviews`, `addresses`, `notifications`, `inventorymovements`, `sellerapplications`.
