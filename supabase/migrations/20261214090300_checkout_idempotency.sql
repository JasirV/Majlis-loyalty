-- =============================================================================
-- Majlis promo checkout: idempotent order completion
-- Migration: 20261214090300_checkout_idempotency
--
-- Adds an idempotency key to orders and replaces complete_checkout() so that:
--   * a retry or a double click returns the same order;
--   * used_count changes only on a successful checkout;
--   * used_count can never pass max_uses;
--   * one order makes at most one redemption.
-- =============================================================================

begin;

-- 1. Idempotency key -----------------------------------------------------------

alter table public.orders
  add column if not exists idempotency_key text;

do $$
begin
  alter table public.orders
    add constraint orders_idempotency_key_format_check
    check (
      idempotency_key is null
      or idempotency_key ~ '^[A-Za-z0-9_-]{8,100}$'
    );
exception
  when duplicate_object then null;
end;
$$;

create unique index if not exists orders_idempotency_key_key
  on public.orders (idempotency_key)
  where idempotency_key is not null;

comment on column public.orders.idempotency_key is
  'Client generated key. A repeated key returns the first order, never a second one.';

-- 2. complete_checkout --------------------------------------------------------

drop function if exists public.complete_checkout(text, bigint, uuid);

create or replace function public.complete_checkout(
  p_code text,
  p_subtotal_fils bigint,
  p_customer_id uuid default null,
  p_idempotency_key text default null
)
returns table (
  order_id uuid,
  promo_id uuid,
  promo_code text,
  subtotal_fils bigint,
  discount_fils bigint,
  total_fils bigint,
  status text,
  created_at timestamptz,
  is_replay boolean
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
  v_key text := nullif(btrim(coalesce(p_idempotency_key, '')), '');
  v_promo public.promos;
  v_discount bigint := 0;
  v_promo_id uuid;
  v_promo_code text;
  v_order public.orders;
  v_existing public.orders;
  v_new_count integer;
begin
  -- Input checks. Totals are always computed here.
  if v_subtotal is null or v_subtotal <= 0 then
    raise exception 'INVALID_SUBTOTAL'
      using errcode = '22023',
            hint = 'Send subtotal_fils in fils, greater than zero.';
  end if;

  -- Customer identity: a signed in user can only check out for themselves.
  if v_caller is null then
    v_customer_id := p_customer_id;
  elsif p_customer_id is null or p_customer_id = v_caller then
    v_customer_id := v_caller;
  else
    raise exception 'CUSTOMER_MISMATCH'
      using errcode = '42501',
            hint = 'The customer id does not match the signed in user.';
  end if;

  -- Idempotency: a known key returns the first order. No second order, no
  -- second redemption, no second counter increase.
  if v_key is not null then
    select o.* into v_existing
    from public.orders o
    where o.idempotency_key = v_key;

    if found then
      return query
      select
        o.id,
        o.promo_id,
        p.code,
        o.subtotal_fils,
        o.discount_fils,
        o.total_fils,
        o.status,
        o.created_at,
        true
      from public.orders o
      left join public.promos p on p.id = o.promo_id
      where o.id = v_existing.id;

      return;
    end if;
  end if;

  if v_code <> '' then
    -- Lock the promo row. Concurrent checkouts wait here, then read the fresh
    -- used_count, so max_uses is never passed.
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
    v_promo_code := v_promo.code;
  end if;

  -- Insert the order. A parallel request with the same key loses the unique
  -- index race; that request returns the winner's order instead of failing.
  begin
    insert into public.orders (
      customer_id,
      subtotal_fils,
      discount_fils,
      total_fils,
      promo_id,
      status,
      idempotency_key
    )
    values (
      v_customer_id,
      v_subtotal,
      v_discount,
      v_subtotal - v_discount,
      v_promo_id,
      'pending',
      v_key
    )
    returning * into v_order;
  exception
    when unique_violation then
      if v_key is null then
        raise;
      end if;

      select o.* into v_order
      from public.orders o
      where o.idempotency_key = v_key;

      if v_order.id is null then
        raise;
      end if;

      return query
      select
        o.id,
        o.promo_id,
        p.code,
        o.subtotal_fils,
        o.discount_fils,
        o.total_fils,
        o.status,
        o.created_at,
        true
      from public.orders o
      left join public.promos p on p.id = o.promo_id
      where o.id = v_order.id;

      return;
  end;

  if v_promo_id is not null then
    insert into public.promo_redemptions (promo_id, order_id, customer_id, discount_fils)
    values (v_promo_id, v_order.id, v_customer_id, v_discount);

    -- The row is locked above. The guard is a second safety net: the counter
    -- can never go past max_uses.
    update public.promos
    set used_count = used_count + 1
    where id = v_promo_id
      and (max_uses is null or used_count < max_uses)
    returning used_count into v_new_count;

    if v_new_count is null then
      raise exception 'PROMO_USAGE_LIMIT_REACHED' using errcode = 'P0001';
    end if;
  end if;

  return query
  select
    v_order.id,
    v_order.promo_id,
    v_promo_code,
    v_order.subtotal_fils,
    v_order.discount_fils,
    v_order.total_fils,
    v_order.status,
    v_order.created_at,
    false;
end;
$$;

revoke all on function public.complete_checkout(text, bigint, uuid, text) from public;
grant execute on function public.complete_checkout(text, bigint, uuid, text)
  to anon, authenticated, service_role;

commit;
