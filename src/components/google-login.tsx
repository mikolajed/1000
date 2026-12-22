"use client";

import { useActionState } from "react";
import { startGoogleSignIn } from "@/lib/google-actions";
import { Busy, Feedback } from "@/components/common";
import { messages } from "@/messages";
import type { ActionResult, Locale } from "@/lib/types";

export function GoogleLogin({ locale }: { locale: Locale }) {
  const t = messages(locale);
  const [state, action, pending] = useActionState<ActionResult, FormData>(
    startGoogleSignIn.bind(null, locale),
    { ok: true },
  );
  return (
    <>
      <form action={action} className="google-login">
        <button className="button secondary wide" disabled={pending}>
          <Busy busy={pending} label={t.loggingIn}>
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.18v5.14h6.6c3.86-3.56 6.09-8.8 6.09-14.82Z"
              />
              <path
                fill="#34A853"
                d="M24 44c5.5 0 10.1-1.82 13.47-4.93l-6.6-5.14c-1.83 1.23-4.17 1.96-6.87 1.96-5.32 0-9.83-3.59-11.45-8.42H5.73v5.3A20 20 0 0 0 24 44Z"
              />
              <path
                fill="#FBBC05"
                d="M12.55 27.47A12.02 12.02 0 0 1 11.91 24c0-1.2.22-2.37.64-3.47v-5.3H5.73A20 20 0 0 0 4 24c0 3.23.77 6.29 2.13 9l6.42-5.53Z"
              />
              <path
                fill="#EA4335"
                d="M24 12.11c3 0 5.7 1.03 7.82 3.06l5.87-5.87A19.65 19.65 0 0 0 24 4 20 20 0 0 0 5.73 15.23l6.82 5.3C14.17 15.7 18.68 12.11 24 12.11Z"
              />
            </svg>
            {t.googleSignIn}
          </Busy>
        </button>
        <Feedback error={state.error} locale={locale} />
      </form>
      <div className="login-divider">
        <span>{t.orEmail}</span>
      </div>
    </>
  );
}
