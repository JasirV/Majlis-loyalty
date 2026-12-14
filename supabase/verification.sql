-- =============================================================================
-- Majlis promo checkout: verification queries
-- Run the checks in the Supabase SQL Editor, one block at a time.
-- =============================================================================

-- 1. Tables and RLS ----------------------------------------------------------

select tablename, rowsecurity as rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in ('profiles', 'promos', 'orders', 'promo_redemptions')
order by tablename;

-- 2. Policies ----------------------------------------------------------------

select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public'
order by tablename, policyname;

-- 3. Functions and their security settings -----------------------------------

select p.proname,
       pg_get_function_identity_arguments(p.oid) as args,
       p.prosecdef as security_definer,
       p.proconfig as settings
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in ('is_admin', 'validate_promo', 'complete_checkout',
                    'calculate_promo_discount', 'handle_new_user',
                    'protect_promo_counters')
order by p.proname;

-- 4. Constraints -------------------------------------------------------------

select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where connamespace = 'public'::regnamespace
order by conrelid::regclass::text, conname;

-- 5. Indexes -----------------------------------------------------------------

select tablename, indexname, indexdef
from pg_indexes
where schemaname = 'public'
order by tablename, indexname;

-- 6. Seed promo --------------------------------------------------------------

select code, discount_type, discount_value, min_order_fils,
       max_discount_fils, max_uses, used_count, is_active
from public.promos
where code = 'WELCOME10';

-- 7. validate_promo: valid code ---------------------------------------------

select * from public.validate_promo('WELCOME10', 12000);
-- Expected: is_valid = true, reason = OK, discount_fils = 1200, total_fils = 10800

-- 8. validate_promo: lower case input is normalized --------------------------

select * from public.validate_promo('  welcome10 ', 12000);
-- Expected: is_valid = true, promo_code = WELCOME10

-- 9. validate_promo: below minimum order -------------------------------------

select * from public.validate_promo('WELCOME10', 4000);
-- Expected: is_valid = false, reason = MIN_ORDER_NOT_MET, discount_fils = 0

-- 10. validate_promo: unknown code ------------------------------------------

select * from public.validate_promo('NOPE', 12000);
-- Expected: is_valid = false, reason = INVALID_CODE

-- 11. validate_promo: discount cap ------------------------------------------

select * from public.validate_promo('WELCOME10', 100000);
-- Expected: discount_fils = 5000 (the max_discount_fils cap)

-- 12. complete_checkout: full flow, then roll back so no test data stays -----

begin;

select * from public.complete_checkout('WELCOME10', 12000);
-- Expected: one order row, discount_fils = 1200, total_fils = 10800, status = pending

select used_count from public.promos where code = 'WELCOME10';
-- Expected: previous value + 1

select r.promo_id, r.order_id, r.discount_fils
from public.promo_redemptions r
order by r.redeemed_at desc
limit 1;
-- Expected: one redemption row for the new order

rollback;

-- 13. complete_checkout: usage limit per promo ------------------------------
-- Use a throwaway promo, then clean up.

insert into public.promos (code, discount_type, discount_value, min_order_fils,
                           max_uses, starts_at, is_active)
values ('LIMIT1', 'fixed', 1000, 0, 1, now(), true)
on conflict (code) do nothing;

select * from public.complete_checkout('LIMIT1', 5000);   -- expected: succeeds
select * from public.complete_checkout('LIMIT1', 5000);   -- expected: PROMO_USAGE_LIMIT_REACHED error

delete from public.promo_redemptions where promo_id = (select id from public.promos where code = 'LIMIT1');
delete from public.orders where promo_id = (select id from public.promos where code = 'LIMIT1');
delete from public.promos where code = 'LIMIT1';

-- 14. Negative and invalid inputs are rejected ------------------------------

select * from public.complete_checkout('WELCOME10', -100);  -- expected: INVALID_SUBTOTAL
select * from public.complete_checkout('NOPE', 12000);      -- expected: INVALID_PROMO_CODE
