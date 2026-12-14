import { createBrowserClient } from "@supabase/ssr";

import { getPublicEnv } from "@/config/env";

/**
 * Supabase client for client components. Do not use in server code.
 */
export function createSupabaseBrowserClient() {
  const env = getPublicEnv();

  return createBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
