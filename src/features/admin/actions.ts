"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getAdminActor } from "@/features/admin/auth";
import { isPromoId } from "@/features/admin/queries";
import { getServerI18n } from "@/i18n/server";
import { validatePromoForm } from "@/lib/validations/promo-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ActionResult, PromoFormValues } from "@/types/admin";

function revalidatePromoPages(id?: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/promos");

  if (id) {
    revalidatePath(`/admin/promos/${id}`);
    revalidatePath(`/admin/promos/${id}/edit`);
  }
}

async function requireAdmin(): Promise<ActionResult | null> {
  const admin = await getAdminActor();

  if (!admin) {
    const { t } = getServerI18n();
    return { status: "error", message: t.admin.sessionExpired };
  }

  return null;
}

export interface LoginInput {
  readonly email: string;
  readonly password: string;
}

export type LoginResult =
  | { readonly status: "success" }
  | {
      readonly status: "error";
      readonly message: string;
    };

/** Sign in with email and password. Only admins get a session. */
export async function loginAction(input: LoginInput): Promise<LoginResult> {
  const { t } = getServerI18n();
  const login = t.admin.login;
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length === 0) {
    return { status: "error", message: login.invalidInput };
  }

  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    console.error("[admin-login] sign in failed:", error?.message ?? "no user");
    return { status: "error", message: login.wrongCredentials };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle<{ role: string }>();

  if (profileError) {
    console.error("[admin-login] role lookup failed:", profileError.message);
    await supabase.auth.signOut();
    return { status: "error", message: login.checkFailed };
  }

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { status: "error", message: login.noAccess };
  }

  redirect("/admin");
}

/** End the admin session. */
export async function logoutAction(): Promise<void> {
  const supabase = createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** Create a promo code. The role is checked here, not in the UI. */
export async function createPromoAction(
  values: PromoFormValues,
): Promise<ActionResult> {
  const { t } = getServerI18n();
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  const validation = validatePromoForm(values, {}, t.admin.form.errors);

  if (!validation.ok) {
    return {
      status: "error",
      message: validation.message,
      fieldErrors: validation.fieldErrors,
    };
  }

  try {
    const supabase = createSupabaseServerClient();
    const payload = validation.payload;

    const { data: existing, error: lookupError } = await supabase
      .from("promos")
      .select("id")
      .eq("code", payload.code)
      .maybeSingle<{ id: string }>();

    if (lookupError) {
      console.error("[admin-promos] duplicate check failed:", lookupError.message);
      return { status: "error", message: t.admin.saveFailed };
    }

    if (existing) {
      return {
        status: "error",
        message: t.admin.form.errors.fixFields,
        fieldErrors: { code: t.admin.form.errors.codeExists },
      };
    }

    const { data: created, error: insertError } = await supabase
      .from("promos")
      .insert(payload)
      .select("id")
      .single<{ id: string }>();

    if (insertError) {
      if (insertError.code === "23505") {
        return {
          status: "error",
          message: t.admin.form.errors.fixFields,
          fieldErrors: { code: t.admin.form.errors.codeExists },
        };
      }

      console.error("[admin-promos] insert failed:", insertError.message);
      return { status: "error", message: t.admin.saveFailed };
    }

    revalidatePromoPages(created?.id);

    return { status: "success", id: created?.id };
  } catch (cause) {
    console.error("[admin-promos] create failed:", cause);
    return { status: "error", message: t.admin.saveFailed };
  }
}

/** Save changes to an existing promo code. */
export async function updatePromoAction(
  promoId: string,
  values: PromoFormValues,
): Promise<ActionResult> {
  const { t } = getServerI18n();
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  if (!isPromoId(promoId)) {
    return { status: "error", message: t.admin.promoNotFound };
  }

  try {
    const supabase = createSupabaseServerClient();

    const { data: current, error: currentError } = await supabase
      .from("promos")
      .select("id, used_count")
      .eq("id", promoId)
      .maybeSingle<{ id: string; used_count: number }>();

    if (currentError) {
      console.error("[admin-promos] lookup failed:", currentError.message);
      return { status: "error", message: t.admin.saveFailed };
    }

    if (!current) {
      return { status: "error", message: t.admin.promoNotFound };
    }

    const validation = validatePromoForm(
      values,
      { usedCount: current.used_count },
      t.admin.form.errors,
    );

    if (!validation.ok) {
      return {
        status: "error",
        message: validation.message,
        fieldErrors: validation.fieldErrors,
      };
    }

    const payload = validation.payload;

    const { data: duplicate, error: lookupError } = await supabase
      .from("promos")
      .select("id")
      .eq("code", payload.code)
      .neq("id", promoId)
      .maybeSingle<{ id: string }>();

    if (lookupError) {
      console.error("[admin-promos] duplicate check failed:", lookupError.message);
      return { status: "error", message: t.admin.saveFailed };
    }

    if (duplicate) {
      return {
        status: "error",
        message: t.admin.form.errors.fixFields,
        fieldErrors: { code: t.admin.form.errors.codeExists },
      };
    }

    // Never send used_count. The database trigger blocks counter changes.
    const { error: updateError } = await supabase
      .from("promos")
      .update(payload)
      .eq("id", promoId);

    if (updateError) {
      if (updateError.code === "23505") {
        return {
          status: "error",
          message: t.admin.form.errors.fixFields,
          fieldErrors: { code: t.admin.form.errors.codeExists },
        };
      }

      console.error("[admin-promos] update failed:", updateError.message);
      return { status: "error", message: t.admin.saveFailed };
    }

    revalidatePromoPages(promoId);

    return { status: "success", id: promoId };
  } catch (cause) {
    console.error("[admin-promos] update failed:", cause);
    return { status: "error", message: t.admin.saveFailed };
  }
}

/** Activate or deactivate a promo code. */
export async function setPromoActiveAction(
  promoId: string,
  isActive: boolean,
): Promise<ActionResult> {
  const { t } = getServerI18n();
  const unauthorized = await requireAdmin();

  if (unauthorized) {
    return unauthorized;
  }

  if (!isPromoId(promoId)) {
    return { status: "error", message: t.admin.promoNotFound };
  }

  try {
    const supabase = createSupabaseServerClient();

    const { data: updated, error } = await supabase
      .from("promos")
      .update({ is_active: isActive })
      .eq("id", promoId)
      .select("id")
      .maybeSingle<{ id: string }>();

    if (error) {
      console.error("[admin-promos] status change failed:", error.message);
      return { status: "error", message: t.admin.saveFailed };
    }

    if (!updated) {
      return { status: "error", message: t.admin.promoNotFound };
    }

    revalidatePromoPages(promoId);

    return { status: "success", id: promoId };
  } catch (cause) {
    console.error("[admin-promos] status change failed:", cause);
    return { status: "error", message: t.admin.saveFailed };
  }
}
