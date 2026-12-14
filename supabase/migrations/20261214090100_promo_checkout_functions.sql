-- =============================================================================
-- Majlis promo checkout: helpers and RPC functions
-- Migration: 20261214090100_promo_checkout_functions
-- =============================================================================

-- 1. Admin check -------------------------------------------------------------
-- Used by RLS policies. Reads profiles with definer rights so a policy on
-- profiles does not call itself.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- 2. Discount calculation ----------------------------------------------------
-- Money in fils. Percentage uses integer math, so the result is always whole fils.

create or replace function public.calculate_promo_discount(
  p_discount_type text,
  p_discount_value integer,
  p_subtotal_fils bigint,
  p_max_discount_fils bigint
)
returns bigint
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_discount bigint;
begin
  if p_subtotal_fils is null or p_subtotal_fils <= 0 then
    return 0;
  end if;

  if p_discount_type = 'percentage' then
    v_discount := (p_subtotal_fils * p_discount_value) / 100;
  elsif p_discount_type = 'fixed' then
    v_discount := p_discount_value;
  else
    return 0;
  end if;

  if p_max_discount_fils is not null and v_discount > p_max_discount_fils then
    v_discount := p_max_discount_fils;
  end if;

  -- Never discount more than the order subtotal.
  if v_discount > p_subtotal_fils then
    v_discount := p_subtotal_fils;
  end if;

  if v_discount < 0 then
    v_discount := 0;
  end if;

  return v_discount;
end;
$$;

revoke all on function public.calculate_promo_discount(text, integer, bigint, bigint) from public;

-- 3. validate_promo ----------------------------------------------------------
-- Read only. Never increments used_count. Safe to call as often as needed.

create or replace function public.validate_promo(
  p_code text,
  p_subtotal_fils bigint
)
returns table (
  is_valid boolean,
  reason text,
  promo_id uuid,
  promo_code text,
  discount_type text,
  discount_value integer,
  min_order_fils bigint,
  max_discount_fils bigint,
  discount_fils bigint,
  total_fils bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_subtotal bigint := coalesce(p_subtotal_fils, 0);
  v_promo public.promos;
  v_found boolean := false;
  v_reason text;
  v_discount bigint := 0;
begin
  if v_code <> '' then
    select p.* into v_promo
    from public.promos p
    where p.code = v_code;
    v_found := found;
  end if;

  if not v_found then
    v_reason := 'INVALID_CODE';
  elsif v_subtotal <= 0 then
    v_reason := 'INVALID_SUBTOTAL';
  elsif not v_promo.is_active then
    v_reason := 'INACTIVE';
  elsif v_promo.starts_at > now() then
    v_reason := 'NOT_STARTED';
  elsif v_promo.expires_at is not null and v_promo.expires_at <= now() then
    v_reason := 'EXPIRED';
  elsif v_promo.max_uses is not null and v_promo.used_count >= v_promo.max_uses then
    v_reason := 'USAGE_LIMIT_REACHED';
  elsif v_subtotal < v_promo.min_order_fils then
    v_reason := 'MIN_ORDER_NOT_MET';
  else
    v_reason := 'OK';
    v_discount := public.calculate_promo_discount(
      v_promo.discount_type,
      v_promo.discount_value,
      v_subtotal,
      v_promo.max_discount_fils
    );
  end if;

  return query
  select
    (v_reason = 'OK') as is_valid,
    v_reason as reason,
    case when v_found then v_promo.id end as promo_id,
    case when v_found then v_promo.code end as promo_code,
    case when v_found then v_promo.discount_type end as discount_type,
    case when v_found then v_promo.discount_value end as discount_value,
    case when v_found then v_promo.min_order_fils end as min_order_fils,
    case when v_found then v_promo.max_discount_fils end as max_discount_fils,
    v_discount as discount_fils,
    (v_subtotal - v_discount) as total_fils;
end;
$$;

revoke all on function public.validate_promo(text, bigint) from public;
grant execute on function public.validate_promo(text, bigint) to anon, authenticated, service_role;

-- 4. complete_checkout -------------------------------------------------------
-- Atomic checkout. Locks the promo row, so two simultaneous checkouts cannot
-- pass the max_uses limit. Amounts are calculated here, never trusted from the
-- client. Creates the order, the redemption and the usage increment together.

create or replace function public.complete_checkout(
  p_code text,
  p_subtotal_fils bigint,
  p_customer_id uuid default null
)
returns table (
  order_id uuid,
  promo_id uuid,
  subtotal_fils bigint,
  discount_fils bigint,
  total_fils bigint,
  status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_caller uuid := auth.uid();
  v_customer_id uuid;
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_subtotal bigint := p_subtotal_fils;
  v_promo public.promos;
  v_discount bigint := 0;
  v_promo_id uuid;
  v_order public.orders;
begin
  -- Input checks. Totals are always computed here.
  if v_subtotal is null or v_subtotal <= 0 then
    raise exception 'INVALID_SUBTOTAL'
      using errcode = '22023', hint = 'Send subtotal_fils in fils, greater than zero.';
  end if;

  -- Customer identity: a signed in user can only check out for themselves.
  if v_caller is null then
    v_customer_id := p_customer_id;
  elsif p_customer_id is null or p_customer_id = v_caller then
    v_customer_id := v_caller;
  else
    raise exception 'CUSTOMER_MISMATCH'
      using errcode = '42501', hint = 'The customer id does not match the signed in user.';
  end if;

  if v_code <> '' then
    -- Lock the row. Concurrent checkouts wait here, then read the fresh used_count.
    select p.* into v_promo
    from public.promos p
    where p.code = v_code
    for update;

    if not found then
      raise exception 'INVALID_PROMO_CODE' using errcode = 'P0001';
    end if;

    if not v_promo.is_active then
      raise exception 'PROMO_INACTIVE' using errcode = 'P0001';
    end if;

    if v_promo.starts_at > now() then
      raise exception 'PROMO_NOT_STARTED' using errcode = 'P0001';
    end if;

    if v_promo.expires_at is not null and v_promo.expires_at <= now() then
      raise exception 'PROMO_EXPIRED' using errcode = 'P0001';
    end if;

    if v_promo.max_uses is not null and v_promo.used_count >= v_promo.max_uses then
      raise exception 'PROMO_USAGE_LIMIT_REACHED' using errcode = 'P0001';
    end if;

    if v_subtotal < v_promo.min_order_fils then
      raise exception 'PROMO_MIN_ORDER_NOT_MET'
        using errcode = 'P0001',
              hint = 'The order subtotal is below the promo minimum.';
    end if;

    v_discount := public.calculate_promo_discount(
      v_promo.discount_type,
      v_promo.discount_value,
      v_subtotal,
      v_promo.max_discount_fils
    );

    if v_discount <= 0 then
      raise exception 'PROMO_NO_DISCOUNT' using errcode = 'P0001';
    end if;

    v_promo_id := v_promo.id;
  end if;

  insert into public.orders (customer_id, subtotal_fils, discount_fils, total_fils, promo_id, status)
  values (
    v_customer_id,
    v_subtotal,
    v_discount,
    v_subtotal - v_discount,
    v_promo_id,
    'pending'
  )
  returning * into v_order;

  if v_promo_id is not null then
    insert into public.promo_redemptions (promo_id, order_id, customer_id, discount_fils)
    values (v_promo_id, v_order.id, v_customer_id, v_discount);

    update public.promos
    set used_count = used_count + 1
    where id = v_promo_id;
  end if;

  return query
  select
    v_order.id,
    v_order.promo_id,
    v_order.subtotal_fils,
    v_order.discount_fils,
    v_order.total_fils,
    v_order.status,
    v_order.created_at;
end;
$$;

revoke all on function public.complete_checkout(text, bigint, uuid) from public;
grant execute on function public.complete_checkout(text, bigint, uuid) to anon, authenticated, service_role;

-- 5. Profile creation for new auth users -------------------------------------
-- A new user always starts as a customer, so nobody can self-promote.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, 'customer')
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users that already exist.
insert into public.profiles (id, role)
select u.id, 'customer'
from auth.users u
on conflict (id) do nothing;
