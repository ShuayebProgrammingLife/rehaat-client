# ReHaat (Client) — Bechedaw.com

**ReHaat** (assignment project **Bechedaw.com**) is a full-stack, role-based community marketplace for buying and selling pre-owned goods in Bangladesh.

- **Live Client**: https://rehaat-web.vercel.app
- **Live Server**: https://rehaat-server.vercel.app

## Key Features by Role

- **Public / Visitors**: Hero & featured listings, popular categories, advanced search/filter/sort/pagination, listing details with gallery & reviews, ReHaat Assistant (AI shopping chat), About, Contact, Terms, Privacy, 404 & 403 pages.
- **Buyer (`user`)**: Register/login, wishlist, checkout with Stripe, order tracking & printable receipt, mark delivered, leave 1 review per delivered order, request refunds, Become a Seller application, profile management.
- **Seller (`seller`)**: Pending/rejected application status gate, create/edit/soft-delete listings with multi-image upload, view sales & paid-only buyer shipping details, mark confirmed orders as shipped, seller analytics & charts.
- **Admin (`admin`)**: Platform analytics & needs-attention panel, user management (ban/unban, promote to seller, view orders), seller application review drawer (approve/reject/suspend), listing moderation & featuring, category CRUD, order & refund management, transaction & net revenue tracking, review moderation.

## Architecture

```mermaid
flowchart LR
  Browser["Next.js 16 Client (rehaat-web.vercel.app)"] -->|Session Cookie| BetterAuth["Better Auth (/api/auth/*)"]
  BetterAuth -->|User & Session| MongoDB[(MongoDB Atlas)]
  Browser -->|Bearer JWT| Express["Express 5 API (rehaat-server.vercel.app)"]
  Express -->|JWKS Verify| BetterAuth
  Express -->|Queries & Aggregations| MongoDB
  Express -->|Checkout & Webhooks| Stripe["Stripe Test Mode"]
  Express -->|Image Upload| ImgBB["ImgBB API"]
  Express -->|Structured JSON| Gemini["Google Gemini API"]
```

### How JWT Verification Works
1. Better Auth runs inside `rehaat-client` (`/api/auth/*`) using the MongoDB adapter and issues short-lived JWTs (`15m`) via `authClient.token()`.
2. `rehaat-server` verifies the `Authorization: Bearer <token>` header against `AUTH_BASE_URL/api/auth/jwks` using `jose`.
3. On every request, Express loads the user's current `role`, `sellerStatus`, and `isBanned` from MongoDB so role changes and bans take effect immediately.

### Payment Flow (Stripe)
1. Buyer submits shipping details on `/checkout/[id]` → `POST /api/v1/orders` atomically reserves the listing for 30 minutes and creates a Stripe Checkout Session using the database price.
2. On return to `/checkout/success`, the client calls `GET /api/v1/payments/confirm?session_id=...` (and Stripe also sends `POST /api/v1/payments/stripe/webhook` with raw-body signature verification).
3. `markOrderPaid` idempotently records the payment, marks the order `confirmed`/`paid`, marks the listing `sold`, and notifies both buyer and seller.

## Tech Stack & Packages

- **Core**: `next` (16.5.3), `react` (19.3.1), `react-dom` (19.3.1), `typescript`
- **Auth & Data**: `better-auth`, `mongodb`, `@tanstack/react-query`
- **UI & Charts**: `tailwindcss`, `radix-ui`, `shadcn`, `lucide-react`, `motion`, `recharts`, `sonner`, `class-variance-authority`, `cn`, `tw-animate-css`, `next-themes`

## Local Setup

1. Copy `.env.example` to `.env.local` and fill in values for:
   - `NEXT_PUBLIC_API_URL`
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL`
   - `MONGODB_URI`
   - `MONGODB_DB`
   - `ADMIN_EMAIL`
2. Run:
   ```bash
   npm install
   npm run dev
   ```

## Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | *(owner to fill)* | *(owner to fill)* |
| Buyer (`user`) | *(owner to fill)* | *(owner to fill)* |
| Seller (`seller`) | *(owner to fill)* | *(owner to fill)* |

## Deployment Notes & Known Limitations

- Deploy on Vercel from `main`; set `BETTER_AUTH_URL` without a trailing slash.
- **Known Limitations**: Contact form and footer newsletter are UI-only; uploaded ImgBB images are public URLs.
