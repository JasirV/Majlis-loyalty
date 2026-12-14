-- =============================================================================
-- Majlis seed data
-- Run after the migrations. Safe to run more than once.
-- =============================================================================

-- WELCOME10: 10% off, minimum order 50 AED, at most 50 AED off, 1000 uses.
insert into public.promos (
  code,
  discount_type,
  discount_value,
  min_order_fils,
  max_discount_fils,
  max_uses,
  starts_at,
  expires_at,
  is_active
)
values (
  'WELCOME10',
  'percentage',
  10,
  5000,
  5000,
  1000,
  now(),
  null,
  true
)
on conflict (code) do nothing;
