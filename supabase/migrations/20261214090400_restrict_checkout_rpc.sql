-- =============================================================================
-- Majlis promo checkout: restrict complete_checkout to the server
-- Migration: 20261214090400_restrict_checkout_rpc
--
-- The anon key is public. While anon can call complete_checkout() directly,
-- anyone can send their own subtotal and skip the server price check.
-- The checkout route now calls this function with the service role key.
--
-- Apply this migration only after SUPABASE_SERVICE_ROLE_KEY is set on the
-- server. Without that key, checkout falls back to the anon key and fails.
-- =============================================================================

revoke all on function public.complete_checkout(text, bigint, uuid, text)
  from public, anon, authenticated;

grant execute on function public.complete_checkout(text, bigint, uuid, text)
  to service_role;

-- validate_promo() stays open to anon: it is read only and returns no secrets.
