import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { loadBook } from "@/lib/auth";
import { playerStats } from "@/lib/domain/scoring";
import { asLocale, messages, number } from "@/messages";
import { Shell } from "@/components/shell";
import { PlayerForm } from "@/components/player-form";
export default async function PlayersPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = asLocale((await params).locale);
  const t = messages(locale);
  const book = await loadBook(locale);
  const renderPlayer = (id: string) => {
    const p = book.players.find((p) => p.id === id)!;
    const stats = playerStats(book, p.id);
    return (
      <Link className="player-row" href={`/${locale}/players/${p.id}`} key={p.id}>
        <span className="player-avatar large">{p.name.charAt(0).toUpperCase()}</span>
        <div className="player-row-name">
          <h3>{p.name}</h3>
          <span>
            {stats.games ? `${stats.games} ${t.gamesPlayed.toLocaleLowerCase()}` : t.noSamples}
          </span>
        </div>
        <div className="player-row-stat">
          <strong>{number(stats.wins, locale)}</strong>
          <span>{t.wins}</span>
        </div>
        <div className="player-row-stat">
          <strong>
            {number(stats.rate, locale, true)}
            {stats.rate !== null ? "%" : ""}
          </strong>
          <span>{t.winRate}</span>
        </div>
        <ArrowUpRight size={19} />
      </Link>
    );
  };
  return (
    <Shell locale={locale} section="players">
      <div className="page-heading">
        <div>
          <h1>{t.roster}</h1>
          <p>{t.playersIntro}</p>
        </div>
        <Users className="heading-icon" size={37} strokeWidth={1.3} />
      </div>
      <div className="setup-grid">
        <section className="surface roster-sheet">
          <div className="section-heading">
            <h2>{t.activePlayers}</h2>
            <span className="muted">{book.players.filter((p) => !p.archived_at).length}</span>
          </div>
          {book.players.filter((p) => !p.archived_at).map((p) => renderPlayer(p.id))}
          {!book.players.some((p) => !p.archived_at) && (
            <div className="empty-sheet">
              <h3>{t.noPlayers}</h3>
              <p>{t.noPlayersHint}</p>
            </div>
          )}
          {book.players.some((p) => p.archived_at) && (
            <details className="archived-players">
              <summary>{t.archivedPlayers}</summary>
              {book.players.filter((p) => p.archived_at).map((p) => renderPlayer(p.id))}
            </details>
          )}
        </section>
        <aside className="surface side-panel">
          <h2>{t.addPlayer}</h2>
          <PlayerForm locale={locale} players={book.players} />
        </aside>
      </div>
      <p className="stats-note">{t.statsNote}</p>
    </Shell>
  );
}
