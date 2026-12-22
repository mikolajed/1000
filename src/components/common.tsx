"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore, useTransition } from "react";
import { CheckCircle2, LoaderCircle, WifiOff } from "lucide-react";
import { setLocale } from "@/lib/actions";
import { messages, type Messages } from "@/messages";
import type { Locale } from "@/lib/types";

export function Feedback({
  error,
  success,
  locale,
}: {
  error?: string;
  success?: string;
  locale: Locale;
}) {
  const t = messages(locale);
  if (error)
    return (
      <div className="feedback error" role="alert">
        <p>{t[error as keyof Messages] ?? t.genericError}</p>
        {error === "auth_required" && (
          <Link href={`/${locale}/login`} target="_blank">
            {t.signIn}
          </Link>
        )}
      </div>
    );
  if (success)
    return (
      <p className="feedback success" role="status">
        <CheckCircle2 size={17} />
        {success}
      </p>
    );
  return null;
}
export function Busy({
  busy,
  children,
  label,
}: {
  busy: boolean;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <>
      {busy ? (
        <>
          <LoaderCircle className="spin" size={18} />
          {label}
        </>
      ) : (
        children
      )}
    </>
  );
}
export function LanguageSwitch({ locale }: { locale: Locale }) {
  const path = usePathname();
  const router = useRouter();
  const [pending, start] = useTransition();
  const other = locale === "pl" ? "en" : "pl";
  return (
    <nav className="language-switch" aria-label={messages(locale).changeLanguage}>
      <span aria-current="true">{locale === "pl" ? "PL" : "EN"}</span>
      <Link
        aria-label={other === "pl" ? "Polski" : "English"}
        aria-disabled={pending}
        href={path.replace(/^\/(pl|en)(?=\/|$)/, `/${other}`)}
        onClick={(event) => {
          event.preventDefault();
          start(async () => {
            await setLocale(other);
            router.push(path.replace(/^\/(pl|en)(?=\/|$)/, `/${other}`));
          });
        }}
      >
        {other === "pl" ? "Polski" : "English"}
      </Link>
    </nav>
  );
}
export function LocaleDocument({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = messages(locale).pageTitle;
  }, [locale]);
  return null;
}
export function useDirtyGuard(dirty: boolean, locale: Locale) {
  const text = messages(locale).unsaved;
  useEffect(() => {
    if (!dirty) return;
    const unload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a[href]") as HTMLAnchorElement | null;
      if (
        !link ||
        link.target === "_blank" ||
        link.hasAttribute("download") ||
        link.getAttribute("href")?.startsWith("#")
      )
        return;
      if (!window.confirm(text)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty, text]);
}
function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}
export function OfflineNotice({ locale }: { locale: Locale }) {
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  return online ? null : (
    <p className="offline-banner" role="alert">
      <WifiOff size={18} />
      {messages(locale).offline}
    </p>
  );
}
