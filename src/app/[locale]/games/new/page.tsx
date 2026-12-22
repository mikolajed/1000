import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { loadBook } from "@/lib/auth";
import { asLocale, messages } from "@/messages";
import { Shell } from "@/components/shell";
import { NewGameForm } from "@/components/new-game-form";
export default async function NewGamePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  const t = messages(locale);
  const book = await loadBook(locale);
  return (
    <Shell locale={locale} section="games">
      <Link className="back-link" href={`/${locale}/games`}>
        <ChevronLeft size={17} />
        {t.backGames}
      </Link>
      <div className="page-heading">
        <div>
          <h1>{t.setupGame}</h1>
          <p>{t.setupHint}</p>
        </div>
      </div>
      <NewGameForm locale={locale} players={book.players} />
    </Shell>
  );
}
