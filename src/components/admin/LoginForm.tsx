"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Field, inputClasses } from "@/components/ui/Field";
import { loginAction } from "@/features/admin/actions";
import { useI18n } from "@/i18n/locale-context";

export interface LoginFormProps {
  notice?: string;
}

/** Email and password form for the admin area. */
export function LoginForm({ notice }: LoginFormProps) {
  const { t } = useI18n();
  const copy = t.admin.login;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setError(null);

    try {
      const result = await loginAction({ email, password });

      if (result.status === "error") {
        setError(result.message);
      }
    } catch {
      // A redirect from the server action also throws here.
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {notice ? (
        <p className="rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-xs leading-relaxed text-gold-strong">
          {notice}
        </p>
      ) : null}

      <Field label={copy.email} htmlFor="admin-email">
        <input
          id="admin-email"
          name="email"
          type="email"
          dir="ltr"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isPending}
          className={inputClasses}
        />
      </Field>

      <Field label={copy.password} htmlFor="admin-password">
        <input
          id="admin-password"
          name="password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={isPending}
          className={inputClasses}
        />
      </Field>

      {error ? (
        <p role="alert" className="text-xs leading-relaxed text-danger">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending ? copy.submitting : copy.submit}
      </Button>

      <p className="text-center text-[0.65rem] uppercase tracking-[0.18em] text-muted">
        {copy.accessOnly}
      </p>
    </form>
  );
}
