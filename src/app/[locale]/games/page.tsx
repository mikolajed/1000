import Link from "next/link";
import { Plus, Spade } from "lucide-react";
import { asLocale, messages } from "@/messages";
import { loadBook } from "@/lib/auth";
import { Shell } from "@/components/shell";
import { GameCard } from "@/components/game-card";

export default async function GamesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const locale = asLocale((await params).locale);
  const t = messages(locale);
  const book = await loadBook(locale);
  const selected = (await searchParams).status ?? "all";
  const status = ["in_progress", "completed", "archived"].includes(selected) ? selected : "all";
  const games = book.games
    .filter((g) => (status === "all" ? g.status !== "archived" : g.status === status))
    .sort(
      (a, b) =>
        Number(b.status === "in_progress") - Number(a.status === "in_progress") ||
        b.created_at.localeCompare(a.created_at),
    );
  return (
    <Shell locale={locale} section="games">
      <div className="page-heading">
        <div>
          <h1>{t.yourGames}</h1>
          <p>{t.gamesIntro}</p>
        </div>
        <Link className="button primary" href={`/${locale}/games/new`}>
          <Plus size={19} />
          {t.newGame}
        </Link>
      </div>
      <nav className="view-tabs" aria-label={t.games}>
        {(["all", "in_progress", "completed", "archived"] as const).map((s) => (
          <Link
            key={s}
            href={`/${locale}/games${s === "all" ? "" : `?status=${s}`}`}
            aria-current={status === s ? "page" : undefined}
          >
            {t[s]}
            <span>
              {
                book.games.filter((g) => (s === "all" ? g.status !== "archived" : g.status === s))
                  .length
              }
            </span>
          </Link>
        ))}
      </nav>
      {games.length ? (
        <div className="games-grid">
          {games.map((game) => (
            <GameCard key={game.id} game={game} book={book} locale={locale} />
          ))}
        </div>
      ) : (
        <section className="surface empty-state">
          <div className="empty-card-art" aria-hidden="true">
            <Spade fill="currentColor" size={48} />
          </div>
          <h2>{book.games.length ? t.noFilteredGames : t.noGames}</h2>
          <p>{t.noGamesHint}</p>
          <Link className="button primary" href={`/${locale}/games/new`}>
            <Plus size={18} />
            {t.newGame}
          </Link>
        </section>
      )}
    </Shell>
  );
}
