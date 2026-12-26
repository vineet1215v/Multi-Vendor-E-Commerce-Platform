# Environment Variables

Never commit `.env` files containing real credentials. Use `backend/.env.example` and `frontend/.env.example` as templates.

## Backend (`backend/.env`)
| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NODE_ENV` | Yes | `development` | `development` \| `test` \| `production` |
| `PORT` | No | `5000` | HTTP port |
| `FRONTEND_URL` | Yes (prod) | `http://localhost:5173` | Comma-separated CORS origin allowlist |
| `MONGODB_URI` | Yes | — | MongoDB Atlas connection URI |
| `JWT_ACCESS_SECRET` | Yes | — | Signing secret for access tokens |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Access token TTL |
| `JWT_REFRESH_SECRET` | Yes | — | Signing secret for refresh tokens |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token TTL |
| `DEFAULT_GST_RATE` | No | `0.18` | Default GST rate |
| `FREE_SHIPPING_THRESHOLD` | No | `999` | INR subtotal threshold for free shipping |
| `STANDARD_SHIPPING_FEE` | No | `99` | Flat shipping fee in INR |
| `PLATFORM_COMMISSION_RATE` | No | `0.08` | Default seller commission rate |

## Future Backend Keys (Unconfigured / Blocked)
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `REDIS_URL`.

## Frontend (`frontend/.env`)
| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Express API base URL |
| `VITE_DATA_MODE` | `mock` | `mock` \| `hybrid` \| `api` |
| `VITE_ENABLE_AI_ASSISTANT` | `true` | Toggle mock AI shopping assistant UI |
