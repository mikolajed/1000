import type { Viewport } from "next";
import Link from "next/link";
import { ArrowRight, Club, Diamond, Heart, Spade } from "lucide-react";
import { LanguageSwitch } from "@/components/common";
import { DeckArt } from "@/components/deck-art";
import { ThemePicker } from "@/components/theme-picker";
import { redirectSignedInAdmin } from "@/lib/auth";
import { asLocale, messages } from "@/messages";
import styles from "./welcome.module.css";

export const viewport: Viewport = { viewportFit: "cover" };

function Hand() {
  return (
    <div className={styles.hand} aria-hidden="true">
      {[Club, Diamond, Heart, Spade].map((Suit, index) => (
        <div className={styles.ace} key={index}>
          <div className={styles.rank}>
            A<Suit fill="currentColor" strokeWidth={1} />
          </div>
          <svg className={styles.seal} viewBox="-40 -40 80 80">
            <use href="#ed-rosette" />
          </svg>
          <Suit className={styles.pip} fill="currentColor" strokeWidth={1} />
        </div>
      ))}
      <DeckArt card />
    </div>
  );
}

export default async function Welcome({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  await redirectSignedInAdmin(locale);
  const t = messages(locale);

  return (
    <main className={styles.welcome}>
      <div className={styles.tools}>
        <ThemePicker locale={locale} />
        <LanguageSwitch locale={locale} />
      </div>
      <div className={styles.center}>
        <Hand />
        <div className={styles.title}>
          <svg aria-hidden="true" viewBox="-2 -50 124 78">
            <use href="#ed-scroll" />
          </svg>
          <h1>Tysiąc</h1>
          <svg aria-hidden="true" viewBox="-2 -50 124 78">
            <use href="#ed-scroll" />
          </svg>
        </div>
        <p>{t.welcomeIntro}</p>
        <Link className={styles.login} href={`/${locale}/login`}>
          {t.signIn} <ArrowRight size={19} aria-hidden />
        </Link>
      </div>
    </main>
  );
}
