import { cache } from "react";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminSession =
  | { readonly status: "anonymous" }
  | { readonly status: "not-admin"; readonly email: string | null }
  | { readonly status: "error" }
  | {
      readonly status: "admin";
      readonly userId: string;
      readonly email: string;
    };

/**
 * Read the signed in user and check the admin role in the database.
 * The role comes from public.profiles, never from the browser.
 * Cached for one request, so a page and its layout share one check.
 */
export const getAdminSession = cache(async (): Promise<AdminSession> => {
  const supabase = createSupabaseServerClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { status: "anonymous" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: string }>();

  if (profileError) {
    console.error("[admin-auth] profile lookup failed:", profileError.message);
    return { status: "error" };
  }

  if (profile?.role !== "admin") {
    return { status: "not-admin", email: user.email ?? null };
  }

  return {
    status: "admin",
    userId: user.id,
    email: user.email ?? "",
  };
});

/** Admin identity, or null. Server actions call this before every write. */
export async function getAdminActor(): Promise<{
  userId: string;
  email: string;
} | null> {
  const session = await getAdminSession();

  return session.status === "admin"
    ? { userId: session.userId, email: session.email }
    : null;
}
