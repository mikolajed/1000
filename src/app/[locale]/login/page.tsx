import { redirect } from "next/navigation";
import { ThemePicker } from "@/components/theme-picker";
import { DeckArt } from "@/components/deck-art";

import { asLocale, messages } from "@/messages";
import { configured } from "@/lib/supabase/server";
import { authorizedClient } from "@/lib/auth";
import { LoginForm } from "@/components/login-form";
import { Brand } from "@/components/shell";
import { Feedback, LanguageSwitch } from "@/components/common";
import { GoogleLogin } from "@/components/google-login";
import { googleAvailable } from "@/lib/google-auth";
import { googleLoginError } from "@/lib/auth-redirects";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ authError?: string | string[] }>;
}) {
  const locale = asLocale((await params).locale);
  const t = messages(locale);
  let allowed = false;
  if (configured()) {
    try {
      await authorizedClient();
      allowed = true;
    } catch {
      /* The login form also reports failed connections. */
    }
  }
  if (allowed) redirect(`/${locale}/games`);
  const google = await googleAvailable();
  const error = googleLoginError((await searchParams).authError);
  return (
    <main className="login-page">
      <section className="login-identity">
        <Brand locale={locale} />
        <DeckArt card />
        <div className="login-tagline">
          <h1>{t.tagline}</h1>
          <p>{t.loginIntro}</p>
        </div>
        <span className="login-felt-note">{t.exactHint}</span>
      </section>
      <section className="login-panel">
        <div className="login-language">
          <ThemePicker locale={locale} />
          <LanguageSwitch locale={locale} />
        </div>
        <div className="login-panel-inner">
          <span className="small-suit" aria-hidden="true">
            ♠
          </span>
          <h2>{configured() ? t.signIn : t.setupTitle}</h2>
          <p className="login-instruction">{configured() ? t.loginNote : t.setupBody}</p>
          <Feedback error={error} locale={locale} />
          {google && <GoogleLogin locale={locale} />}
          {configured() && <LoginForm locale={locale} autoFocus={!google} />}
        </div>
        <span className="login-panel-foot">Tysiąc · {t.private}</span>
      </section>
    </main>
  );
}
