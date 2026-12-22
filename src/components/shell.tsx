import Link from "next/link";
import { Download, LockKeyhole, LogOut, Spade } from "lucide-react";
import { signOut } from "@/lib/actions";
import { ThemePicker } from "@/components/theme-picker";
import { DeckArt } from "@/components/deck-art";
import { messages } from "@/messages";
import { LanguageSwitch, OfflineNotice } from "@/components/common";
import type { Locale } from "@/lib/types";

export function Brand({ locale, welcome = false }: { locale: Locale; welcome?: boolean }) {
  return (
    <Link className="brand" href={welcome ? `/${locale}` : `/${locale}/games`}>
      <Spade aria-hidden="true" size={25} fill="currentColor" strokeWidth={1} />
      <span>
        Tysiąc<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
export function Shell({
  locale,
  section,
  children,
}: {
  locale: Locale;
  section: "games" | "players";
  children: React.ReactNode;
}) {
  const t = messages(locale);
  return (
    <>
      <a className="skip-link" href="#content">
        {t.skipContent}
      </a>
      <header className="site-header">
        <div className="header-inner">
          <Brand locale={locale} />
          <nav className="main-nav" aria-label={t.menu}>
            <Link href={`/${locale}/games`} aria-current={section === "games" ? "page" : undefined}>
              {t.games}
            </Link>
            <Link
              href={`/${locale}/players`}
              aria-current={section === "players" ? "page" : undefined}
            >
              {t.players}
            </Link>
          </nav>
          <div className="header-tools">
            <ThemePicker locale={locale} />
            <LanguageSwitch locale={locale} />
            <form action={signOut.bind(null, locale)}>
              <button
                type="submit"
                className="icon-button logout"
                title={t.signOut}
                aria-label={t.signOut}
              >
                <LogOut size={18} />
              </button>
            </form>
          </div>
        </div>
      </header>
      <OfflineNotice locale={locale} />
      <main id="content" className="main-content">
        <DeckArt />
        {children}
      </main>
      <footer className="site-footer">
        <span>
          <LockKeyhole size={13} />
          {t.private}
        </span>
        <Link href={`/${locale}/backup`} download>
          <Download size={15} />
          {t.export}
        </Link>
        <span className="footer-note">{t.exactHint}</span>
      </footer>
    </>
  );
}
