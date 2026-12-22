import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { loadBook } from "@/lib/auth";
import { asLocale, date, messages } from "@/messages";
import { Shell } from "@/components/shell";
import { gameTitle } from "@/components/game-card";
import { ScoreSheet } from "@/components/score-sheet";
export default async function GamePage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = asLocale(raw);
  const t = messages(locale);
  const book = await loadBook(locale);
  const game = book.games.find((g) => g.id === id);
  if (!game) notFound();
  return (
    <Shell locale={locale} section="games">
      <Link className="back-link" href={`/${locale}/games`}>
        <ChevronLeft size={17} />
        {t.backGames}
      </Link>
      <div className="page-heading game-heading">
        <div>
          <div className="game-meta">
            <span className={`status status-${game.status}`}>
              <span />
              {t[game.status]}
            </span>
            <span>{date(game.created_at, locale)}</span>
          </div>
          <h1>{gameTitle(game, locale)}</h1>
        </div>
        <span className="target-label">
          {t.targetLabel}
          <strong>{game.target_score}</strong>
        </span>
      </div>
      <ScoreSheet locale={locale} game={game} book={book} />
    </Shell>
  );
}
