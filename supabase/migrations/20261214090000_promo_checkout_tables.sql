-- =============================================================================
-- Majlis promo checkout: tables, constraints and indexes
-- Migration: 20261214090000_promo_checkout_tables
-- =============================================================================

-- 1. Profiles ----------------------------------------------------------------
-- One row per auth user. Role decides admin access.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer',
  created_at timestamptz not null default now(),
  constraint profiles_role_check check (role in ('customer', 'admin'))
);

comment on table public.profiles is 'Application profile for each Supabase auth user.';
comment on column public.profiles.role is 'customer or admin. Changed only by the service role.';

-- 2. Promos ------------------------------------------------------------------

create table if not exists public.promos (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  discount_type text not null,
  discount_value integer not null,
  min_order_fils bigint not null default 0,
  max_discount_fils bigint,
  max_uses integer,
  used_count integer not null default 0,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),

  -- Unique promo codes.
  constraint promos_code_key unique (code),

  -- Codes are always stored in upper case and contain safe characters only.
  constraint promos_code_format_check check (
    code = upper(code) and code ~ '^[A-Z0-9][A-Z0-9_-]{2,31}$'
  ),

  -- Valid discount types.
  constraint promos_discount_type_check check (
    discount_type in ('percentage', 'fixed')
  ),

  -- Non-negative discount values, and percentage must be 1..100.
  constraint promos_discount_value_check check (
    discount_value > 0
    and (discount_type <> 'percentage' or discount_value <= 100)
  ),

  -- Money is never negative.
  constraint promos_min_order_check check (min_order_fils >= 0),
  constraint promos_max_discount_check check (
    max_discount_fils is null or max_discount_fils > 0
  ),

  -- Usage limits.
  constraint promos_max_uses_check check (max_uses is null or max_uses > 0),
  constraint promos_used_count_check check (used_count >= 0),
  constraint promos_usage_limit_check check (
    max_uses is null or used_count <= max_uses
  ),

  -- Date window.
  constraint promos_window_check check (
    expires_at is null or expires_at > starts_at
  ),

  -- A fixed discount can never be larger than the largest possible order cap.
  constraint promos_fixed_cap_check check (
    discount_type <> 'fixed'
    or max_discount_fils is null
    or discount_value <= max_discount_fils
  )
);

comment on table public.promos is 'Promo codes. Amounts are in fils (1 AED = 100 fils).';
comment on column public.promos.used_count is 'Incremented only by complete_checkout().';

create index if not exists idx_promos_active_window
  on public.promos (is_active, starts_at, expires_at);

-- 3. Orders ------------------------------------------------------------------

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users (id) on delete set null,
  subtotal_fils bigint not null,
  discount_fils bigint not null default 0,
  total_fils bigint not null,
  promo_id uuid references public.promos (id) on delete set null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),

  constraint orders_status_check check (
    status in ('pending', 'paid', 'cancelled')
  ),
  constraint orders_subtotal_check check (subtotal_fils > 0),
  constraint orders_discount_check check (discount_fils >= 0),
  constraint orders_total_check check (total_fils >= 0),

  -- Valid order totals: total is always subtotal minus discount.
  constraint orders_totals_check check (
    discount_fils <= subtotal_fils
    and total_fils = subtotal_fils - discount_fils
  ),

  -- A discount needs a promo.
  constraint orders_promo_discount_check check (
    promo_id is not null or discount_fils = 0
  )
);

comment on table public.orders is 'Orders. Written only by complete_checkout() and the service role.';

create index if not exists idx_orders_customer_created
  on public.orders (customer_id, created_at desc);

create index if not exists idx_orders_promo_id
  on public.orders (promo_id);

-- 4. Promo redemptions -------------------------------------------------------

create table if not exists public.promo_redemptions (
  id uuid primary key default gen_random_uuid(),
  promo_id uuid not null references public.promos (id) on delete restrict,
  order_id uuid not null references public.orders (id) on delete cascade,
  customer_id uuid references auth.users (id) on delete set null,
  discount_fils bigint not null,
  redeemed_at timestamptz not null default now(),

  -- Unique order redemption: one redemption per order.
  constraint promo_redemptions_order_id_key unique (order_id),

  constraint promo_redemptions_discount_check check (discount_fils > 0)
);

comment on table public.promo_redemptions is 'Audit row for each promo used on an order.';

create index if not exists idx_promo_redemptions_promo_id
  on public.promo_redemptions (promo_id);

create index if not exists idx_promo_redemptions_customer_id
  on public.promo_redemptions (customer_id);
