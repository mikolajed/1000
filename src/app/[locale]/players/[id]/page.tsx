import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Trophy } from "lucide-react";
import { loadBook } from "@/lib/auth";
import { playerStats } from "@/lib/domain/scoring";
import { asLocale, date, messages, number } from "@/messages";
import { Shell } from "@/components/shell";
import { gameTitle } from "@/components/game-card";
import { ArchivePlayer, PlayerForm } from "@/components/player-form";
export default async function PlayerPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = asLocale(raw);
  const t = messages(locale);
  const book = await loadBook(locale);
  const player = book.players.find((p) => p.id === id);
  if (!player) notFound();
  const stats = playerStats(book, id);
  return (
    <Shell locale={locale} section="players">
      <Link className="back-link" href={`/${locale}/players`}>
        <ChevronLeft size={17} />
        {t.backPlayers}
      </Link>
      <div className="page-heading profile-heading">
        <div className="profile-title">
          <span className="player-avatar huge">{player.name.charAt(0).toUpperCase()}</span>
          <div>
            <span className="muted">{t.profile}</span>
            <h1>{player.name}</h1>
          </div>
        </div>
        {player.archived_at && <span className="status status-archived">{t.archived}</span>}
      </div>
      <div className="stats-strip">
        {[
          [t.gamesPlayed, number(stats.games, locale)],
          [t.wins, number(stats.wins, locale)],
          [t.draws, number(stats.draws, locale)],
          [t.winRate, `${number(stats.rate, locale, true)}${stats.rate !== null ? "%" : ""}`],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <p className="stats-note">{t.statsNote}</p>
      <div className="detail-grid">
        <section className="surface">
          <div className="section-heading">
            <h2>{t.points}</h2>
            <Trophy size={19} />
          </div>
          <dl className="stat-details">
            {[
              [t.totalPoints, stats.total, false],
              [t.average, stats.average, true],
              [t.best, stats.best, false],
              [t.bestRound, stats.bestRound, false],
            ].map(([label, value, decimal]) => (
              <div key={String(label)}>
                <dt>{label}</dt>
                <dd>{number(value as number | null, locale, Boolean(decimal))}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="surface side-panel">
          <h2>{t.rename}</h2>
          <PlayerForm locale={locale} players={book.players} player={player} />
          <div className="form-divider" />
          <ArchivePlayer locale={locale} player={player} />
        </section>
      </div>
      <section className="surface recent-games">
        <div className="section-heading">
          <h2>{t.recentGames}</h2>
          <span>{stats.games}</span>
        </div>
        {!stats.recent.length ? (
          <div className="empty-sheet">
            <h3>{t.noCompleted}</h3>
            <p>{t.noCompletedHint}</p>
          </div>
        ) : (
          stats.recent.map((result) => (
            <Link
              key={result.game.id}
              href={`/${locale}/games/${result.game.id}`}
              className="recent-row"
            >
              <div>
                <strong>{gameTitle(result.game, locale)}</strong>
                <span>{date(result.game.completed_at!, locale)}</span>
              </div>
              <span className={`result-badge ${result.winner === id ? "won" : ""}`}>
                {result.winner === id
                  ? t.outcomeWin
                  : result.draw && result.leaders.includes(id)
                    ? t.outcomeDraw
                    : t.outcomePlayed}
              </span>
              <strong>{number(result.totals[id], locale)}</strong>
            </Link>
          ))
        )}
      </section>
    </Shell>
  );
}
