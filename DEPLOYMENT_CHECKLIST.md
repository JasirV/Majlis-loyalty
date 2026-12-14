# Deployment checklist

## Repository and secrets

- [ ] `.env` is gitignored and not committed.
- [ ] No secrets in GitHub (service role key, anon key only in env settings).
- [ ] `.gitignore` ignores `.freebuff`, `.next`, `node_modules`, `.env`.

## Build and quality

- [ ] `npm run lint` passes.
- [ ] `npx tsc --noEmit` passes.
- [ ] `npm run build` passes.

## Vercel

- [ ] Project imported from the existing Git repository.
- [ ] Environment variables set in Vercel:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `NEXT_PUBLIC_SITE_URL` (production URL)
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Production build succeeds on Vercel.

## Supabase

- [ ] All migrations applied in order.
- [ ] `20261214090400_restrict_checkout_rpc.sql` applied.
- [ ] Seed data loaded (`WELCOME10`).
- [ ] Admin user created and `profiles.role = 'admin'`.
- [ ] Site URL and redirect URLs set to the production domain.
- [ ] RLS enabled on `profiles`, `promos`, `orders`, `promo_redemptions`.

## Functional checks (live URL)

- [ ] Public Vercel URL loads.
- [ ] Customer checkout works end to end.
- [ ] Promo code validation works.
- [ ] Promo usage enforcement works (limit, expiry, minimum order).
- [ ] Admin dashboard loads and requires login.
- [ ] Admin can create and edit promos.
- [ ] Bilingual support works (Arabic RTL, English LTR).
- [ ] Mobile responsiveness checked on phone and tablet.

## Sign-off

- [ ] Final configuration approved by owner.
- [ ] Live URL tested and confirmed working.
