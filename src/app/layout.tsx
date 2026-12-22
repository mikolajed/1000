import type { Metadata } from "next";
import { headers } from "next/headers";
import { asLocale, messages } from "@/messages";
import "@fontsource/literata/latin-ext-500.css";
import "@fontsource/literata/latin-500.css";
import "@fontsource/source-sans-3/latin-ext-400.css";
import "@fontsource/source-sans-3/latin-400.css";
import "@fontsource/source-sans-3/latin-ext-600.css";
import "@fontsource/source-sans-3/latin-600.css";
import "@fontsource/literata/latin-ext-500-italic.css";
import "@fontsource/literata/latin-500-italic.css";
import "@fontsource/source-sans-3/latin-ext-800.css";
import "@fontsource/source-sans-3/latin-800.css";
import { initializeDeck } from "@/lib/themes";
import "./globals.css";
import "./decks.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = messages(asLocale((await headers()).get("x-scorebook-locale") ?? "pl"));
  return {
    title: { default: t.pageTitle, template: "%s · Tysiąc" },
    description: t.pageDescription,
    robots: { index: false, follow: false },
  };
}
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = (await headers()).get("x-scorebook-locale") === "en" ? "en" : "pl";
  return (
    <html lang={locale} data-deck="Heritage" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeDeck }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
