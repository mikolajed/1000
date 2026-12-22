"use client";
import { useParams } from "next/navigation";
import { asLocale, messages } from "@/messages";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const locale = asLocale(String(useParams().locale));
  const t = messages(locale);
  return (
    <main className="standalone-error surface">
      <span className="empty-suit" aria-hidden="true">
        ♠
      </span>
      <h1>{t.errorTitle}</h1>
      <p>{t.errorHint}</p>
      <button className="button primary" onClick={reset}>
        {t.tryAgain}
      </button>
    </main>
  );
}
