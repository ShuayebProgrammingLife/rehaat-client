# ReHaat workspace rules

Two repos here: rehaat-client (Next.js 16 App Router, TypeScript, Tailwind 4, shadcn/ui Radix, Better Auth) and rehaat-server (Express 5, TypeScript ESM, MongoDB native driver, zod, jose). Product: ReHaat, a community marketplace for pre-owned goods in Bangladesh (assignment name: Bechedaw.com). Live: client https://rehaat-web.vercel.app, server https://rehaat-server.vercel.app. Both deploy on Vercel from GitHub main.

## Non-negotiable
- Never print, log, commit or hardcode secrets. Real values live in .env / .env.local and Vercel settings. Keep .env.example files in sync (names only).
- Small steps. Commit after every logical change with a conventional message (feat|fix|docs|chore|refactor(scope): what). Commits are graded: client needs at least 20, server at least 12, all meaningful. Never one giant commit. Commit inside the correct repo folder.
- Before each commit: server `npm run typecheck`; client `npm run lint && npm run build`. Never commit a broken build, main is production.
- Do not rewrite or restyle working code. No new dependencies except those named in the task (say why if essential).
- Prices and amounts always come from the database on the server, never from the client.
- Every API route uses authenticate plus a role guard unless explicitly public. Never trust role, sellerId or userId sent by the client.

## Server conventions (rehaat-server)
- ESM with Node16 resolution: relative imports end in .js. Express 5 (async handlers may throw). API prefix /api/v1.
- Module layout: src/modules/<name>/<name>.schema.ts (zod), .service.ts (database logic), .routes.ts (thin handlers). Mount routers in src/app.ts.
- Helpers: ok(res, data, message, meta, status) in src/lib/response.ts; AppError(status, message) in src/middleware/error.ts; toObjectId, paginationSchema and pageMeta in src/lib; collection accessors in src/lib/collections.ts; typed models in src/types/models.ts; authenticate, requireRole, requireApprovedSeller in src/middleware.
- Response shape: { success, message, data, meta? }. Validate every body and query with zod inside the route.
- Routes that need raw or large bodies (uploads, payment webhooks) are mounted BEFORE the app-wide express.json() (1 MB).
- JWT: Better Auth runs in the client app. Express verifies the JWT against the client's /api/auth/jwks (env AUTH_BASE_URL) and loads role and ban status from the users collection on every request.
- Indexes go in src/scripts/create-indexes.ts (npm run db:indexes). Seeds: npm run db:seed and db:seed:demo.
- Vercel serverless: no background jobs, no local disk, request body max about 4.5 MB.

## Client conventions (rehaat-client)
- Next.js 16: params and searchParams are Promises. next/image uses preload, not priority. Route groups: (public) has navbar and footer, (auth) is login and register, dashboard has its own layout.
- Server components call apiGet() from src/lib/api.ts. Client components call the API with a JWT from authClient.token() (pattern in src/lib/image-upload.ts).
- UI: brand tokens are in globals.css. Green is primary, terracotta only for the main call to action (Button variant cta). Reuse ListingCard, EmptyState, ErrorState, SectionHeader, CategoryIcon, sonner toasts. Every data view needs loading (skeleton), empty and error states. Forms validate on client and server and show field errors. Destructive actions use a confirmation dialog. Fully responsive, tables become cards on phones.
- Do not add loading.tsx to a page that calls notFound() (it turns the 404 into a 200).
- Lint: never create a component during render (no `const Icon = fn()` inside a component); use a small component with a static lookup.

## Auth model (do not change)
- Collection users (Better Auth user model): role (admin|user|seller), sellerStatus (pending|approved|rejected), isBanned, image, phone, address, businessName, businessDescription. Role is set only by a server hook from signupIntent (buy|sell); ADMIN_EMAIL becomes admin. The client never sends a role.
- Seller-only APIs need role seller AND sellerStatus approved.

## Local setup
Client http://localhost:3000, server http://localhost:5001 (macOS uses 5000). Local database rehaat_dev, production rehaat. If BETTER_AUTH_SECRET changes, drop the jwks collection.

## Done means
Typecheck, lint and build pass; feature works for the right roles only; loading, empty and error states exist; committed in small commits; short walkthrough written.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
