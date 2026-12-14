# Majlis Promo Code Checkout System

A bilingual (Arabic/English) cafe checkout demo. Customers build a cart, apply a promo code, and place an order. Admins manage promo codes and view redemption history. Prices and discounts are calculated on the server; the browser never sets a price.

## Features

- Customer cart with quantity controls and live totals.
- Promo code validation and discount calculation on the server.
- Percentage and fixed-amount discounts with minimum order and maximum discount caps.
- Usage limits and expiry handling for promo codes.
- Idempotent checkout (repeated requests return the first order).
- Bilingual UI: Arabic (RTL) and English (LTR).
- Admin dashboard: promo CRUD, activate/deactivate, redemption history, stats.
- Server-side price catalog; the client sends product ids and quantities only.
- Fail-closed checkout: disabled when the service role key is missing.

## Technology stack

- Next.js 14 (App Router, TypeScript)
- React 18
- Tailwind CSS
- Supabase (Postgres, Auth, RLS)
- Zod for validation
- ESLint

## Architecture

```
Browser (cart, promo input)
   |
   | POST /api/promos/validate   (read only, anon key on server)
   | POST /api/checkout          (service role key on server)
   v
Next.js route handlers
   |
   | priceCart() from server catalog
   | complete_checkout() RPC (transaction)
   v
Supabase Postgres (RLS, triggers, functions)
```

- `src/lib/catalog/products.ts` holds all prices. The checkout API reads it; the client never sends prices.
- `complete_checkout()` runs the promo check, discount, order insert, redemption insert, and counter update in one transaction.
- Admin pages use Supabase Auth plus a `profiles.role` check on the server.

## Folder structure

```
src/
  app/            Next.js routes (pages, admin, api)
  components/     UI components (checkout, admin, shared)
  config/         Environment parsing (env.ts)
  features/       Business logic (cart, checkout, promos, admin)
  hooks/          React hooks
  i18n/           Dictionaries and locale context
  lib/            Catalog, promos, supabase clients, validations, utils
  types/          Shared TypeScript types
supabase/
  migrations/     SQL migrations (run in order)
  seed.sql        Seed data
  verification.sql Verification queries
```

## Environment setup

Copy `.env.example` to `.env` and fill in the values.

```
NEXT_PUBLIC_SUPABASE_URL=        # Supabase project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=   # Supabase anon/public key
NEXT_PUBLIC_SITE_URL=            # Public site URL (http://localhost:3000 in dev)
SUPABASE_SERVICE_ROLE_KEY=       # Server only. Required for checkout.
```

Rules:

- Never commit `.env`. It is gitignored.
- `SUPABASE_SERVICE_ROLE_KEY` must never reach the browser or GitHub.
- In production, set these in the Vercel project settings, not in the repo.

## Supabase setup

1. Create a Supabase project.
2. Copy the project URL and anon key into `.env` (and later into Vercel).
3. Run the migrations in `supabase/migrations/` in filename order.
4. Run `supabase/seed.sql` to create the `WELCOME10` promo code.
5. Create an admin user in Supabase Auth, then set `profiles.role = 'admin'` for that user (see Admin account setup).
6. Apply `supabase/migrations/20261214090400_restrict_checkout_rpc.sql` before production. It removes anon access to `complete_checkout()`.

## Database migrations

Run in order:

1. `20261214090000_promo_checkout_tables.sql`
2. `20261214090100_promo_checkout_functions.sql`
3. `20261214090200_promo_checkout_rls.sql`
4. `20261214090300_checkout_idempotency.sql`
5. `20261214090400_restrict_checkout_rpc.sql` (required for production security)

Use the Supabase SQL Editor or the Supabase CLI.

## Admin account setup

1. In Supabase Dashboard, go to Authentication and create a user (email + password).
2. In the SQL Editor run:

```sql
update public.profiles set role = 'admin' where id = '<user-uuid>';
```

3. Sign in at `/admin/login`.

## Local development

```
npm install
cp .env.example .env
# fill in .env
npm run dev
```

Open `http://localhost:3000`.

Checks:

```
npm run lint
npx tsc --noEmit
npm run build
```

## Deployment (Vercel)

1. Push the repository to GitHub (without `.env`).
2. Import the project in Vercel.
3. Set environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your production URL)
   - `SUPABASE_SERVICE_ROLE_KEY` (server only)
4. Deploy.
5. In Supabase, set the site URL and redirect URLs to the production domain.
6. Apply migration `20261214090400_restrict_checkout_rpc.sql` if not already applied.
7. Test the live URL before announcing.

Do not deploy until the final configuration is approved.

## Test scenarios

Customer:

- Empty cart shows the empty state.
- Add products and change quantities.
- Apply `WELCOME10` with subtotal >= minimum order: discount applied.
- Apply `WELCOME10` with subtotal below minimum: rejected.
- Apply unknown code: rejected.
- Remove promo code: totals reset.
- Checkout with valid cart: order created, reference shown.
- Repeat checkout with same idempotency key: same order returned.
- Checkout without service role key: returns 503.

Admin:

- Unauthenticated visit to `/admin` redirects to `/admin/login`.
- Non-admin user cannot log in.
- Admin can create, edit, activate, and deactivate promos.
- Admin can view redemption history.
- Direct anon call to `complete_checkout()` must fail after migration.

Security:

- `.env` is not committed.
- Service role key is not in the client bundle.
- Tables are not readable by anon.
- `complete_checkout()` is callable only by service role after migration.

## Technical decisions

- Prices live only in `src/lib/catalog/products.ts`. The client sends ids and quantities.
- Promo validation uses the anon key through a server route; it is read only.
- Checkout uses the service role key and the `complete_checkout()` RPC in one transaction.
- Admin authorization is checked on the server via `profiles.role`, not in the UI.
- Environment parsing uses Zod and fails fast on missing required values.

## Trade-offs

- No payment provider is integrated; orders are created as `pending`.
- No customer accounts; `customer_id` is null.
- Demo promo codes are used only when Supabase env vars are missing.
- Admin RLS relies on the `is_admin()` SQL function.

## Future improvements

- Add a payment provider and order status updates.
- Add customer accounts and order history.
- Add rate limiting on checkout and promo validation.
- Add automated end-to-end tests.
- Add audit logging for admin actions.
- Add pagination and search to the admin promo list.
