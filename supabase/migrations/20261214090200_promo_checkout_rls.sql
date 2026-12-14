-- =============================================================================
-- Majlis promo checkout: row level security
-- Migration: 20261214090200_promo_checkout_rls
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.promos enable row level security;
alter table public.orders enable row level security;
alter table public.promo_redemptions enable row level security;

-- -----------------------------------------------------------------------------
-- Table privileges
-- RLS does not replace privileges. Remove every default write first, then grant
-- only what each role needs.
-- Anonymous users get no table access at all. They use the RPC functions.
-- -----------------------------------------------------------------------------

revoke all on public.profiles from anon, authenticated;
revoke all on public.promos from anon, authenticated;
revoke all on public.orders from anon, authenticated;
revoke all on public.promo_redemptions from anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.promos to authenticated;
grant select on public.orders to authenticated;
grant select on public.promo_redemptions to authenticated;

-- -----------------------------------------------------------------------------
-- profiles
-- -----------------------------------------------------------------------------

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles
  for select
  to authenticated
  using (id = auth.uid() or public.is_admin());

-- Only admins change roles. A customer can never update a profile.
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- No insert policy: rows come from the auth.users trigger.
-- No delete policy: rows are removed by the cascade from auth.users.

-- -----------------------------------------------------------------------------
-- promos
-- -----------------------------------------------------------------------------

drop policy if exists "promos_select_active" on public.promos;
create policy "promos_select_active"
  on public.promos
  for select
  to authenticated
  using (
    public.is_admin()
    or (
      is_active
      and starts_at <= now()
      and (expires_at is null or expires_at > now())
    )
  );

drop policy if exists "promos_insert_admin" on public.promos;
create policy "promos_insert_admin"
  on public.promos
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "promos_update_admin" on public.promos;
create policy "promos_update_admin"
  on public.promos
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "promos_delete_admin" on public.promos;
create policy "promos_delete_admin"
  on public.promos
  for delete
  to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- orders
-- Customers read only their own orders. Nobody writes from the client:
-- complete_checkout() creates orders with definer rights.
-- -----------------------------------------------------------------------------

drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders
  for select
  to authenticated
  using (customer_id = auth.uid() or public.is_admin());

-- No insert, update or delete policy. A customer cannot change totals.

-- -----------------------------------------------------------------------------
-- promo_redemptions
-- -----------------------------------------------------------------------------

drop policy if exists "promo_redemptions_select_own_or_admin" on public.promo_redemptions;
create policy "promo_redemptions_select_own_or_admin"
  on public.promo_redemptions
  for select
  to authenticated
  using (customer_id = auth.uid() or public.is_admin());

-- No insert, update or delete policy. Redemptions are written only by the RPC.

-- -----------------------------------------------------------------------------
-- Guard: used_count only changes through the RPC or the service role.
-- A direct UPDATE from an admin could break the redemption audit trail.
-- -----------------------------------------------------------------------------

create or replace function public.protect_promo_counters()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.used_count <> old.used_count and current_user in ('anon', 'authenticated') then
    raise exception 'PROMO_COUNTER_PROTECTED'
      using errcode = '42501',
            hint = 'used_count changes only through complete_checkout().';
  end if;

  return new;
end;
$$;

revoke all on function public.protect_promo_counters() from public;

drop trigger if exists trg_promos_protect_counters on public.promos;
create trigger trg_promos_protect_counters
  before update on public.promos
  for each row execute function public.protect_promo_counters();
