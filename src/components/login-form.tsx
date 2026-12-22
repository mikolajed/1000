"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { login } from "@/lib/actions";
import { messages } from "@/messages";
import { Busy, Feedback } from "@/components/common";
import type { Locale } from "@/lib/types";

export function LoginForm({ locale, autoFocus = true }: { locale: Locale; autoFocus?: boolean }) {
  const t = messages(locale);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <form
      className="form-stack login-form"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setError(undefined);
        start(async () => {
          try {
            const result = await login(
              locale,
              String(data.get("email")),
              String(data.get("password")),
            );
            if (result.ok) {
              router.replace(`/${locale}/games`);
              router.refresh();
            } else setError(result.error);
          } catch {
            setError("loginError");
          }
        });
      }}
    >
      <label>
        {t.email}
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          maxLength={254}
          placeholder="you@example.com"
          autoFocus={autoFocus}
        />
      </label>
      <label>
        {t.password}
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          maxLength={1024}
        />
      </label>
      <Feedback error={error} locale={locale} />
      <button className="button primary wide" disabled={pending}>
        <Busy busy={pending} label={t.loggingIn}>
          {t.signIn}
          <ArrowRight size={18} />
        </Busy>
      </button>
      <p className="login-access">
        <LockKeyhole size={14} />
        {t.noAccount}
      </p>
    </form>
  );
}
