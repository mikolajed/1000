import Link from "next/link";
import { headers } from "next/headers";
import { asLocale, messages } from "@/messages";
export default async function NotFound() {
  const locale = asLocale((await headers()).get("x-scorebook-locale") ?? "pl");
  const t = messages(locale);
  return (
    <main className="standalone-error surface">
      <span className="empty-suit" aria-hidden="true">
        ♠
      </span>
      <h1>404</h1>
      <p>{t.notFound}</p>
      <Link className="button primary" href={`/${locale}/games`}>
        {t.backGames}
      </Link>
    </main>
  );
}
