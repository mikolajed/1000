import Link from "next/link";
import { ArrowUpRight, Trophy } from "lucide-react";
import { date, messages, number } from "@/messages";
import { gameOutcome } from "@/lib/domain/scoring";
import type { Book, Game, Locale } from "@/lib/types";

export function gameTitle(game: Game, locale: Locale) {
  return game.name || `${messages(locale).game} · ${date(game.created_at, locale)}`;
}
export function GameCard({ game, book, locale }: { game: Game; book: Book; locale: Locale }) {
  const t = messages(locale);
  const outcome = gameOutcome(book, game);
  const players = book.game_players
    .filter((p) => p.game_id === game.id)
    .sort((a, b) => a.seat - b.seat);
  const rounds = book.rounds.filter((r) => r.game_id === game.id && !r.voided_at).length;
  return (
    <Link
      className={`game-card ${game.status === "in_progress" ? "active-game" : ""}`}
      href={`/${locale}/games/${game.id}`}
    >
      <div className="game-card-top">
        <span className={`status status-${game.status}`}>
          <span />
          {t[game.status]}
        </span>
        <span>{date(game.created_at, locale)}</span>
      </div>
      <h2>{gameTitle(game, locale)}</h2>
      <div className="game-card-scores">
        {players.map((p) => (
          <div key={p.player_id}>
            <span>
              {p.name_snapshot}
              {game.status === "completed" && outcome.winner === p.player_id && (
                <Trophy size={13} />
              )}
            </span>
            <strong>{number(outcome.totals[p.player_id], locale)}</strong>
          </div>
        ))}
      </div>
      <div className="game-card-bottom">
        <span>
          {rounds} {t.roundCount}
        </span>
        <span>
          {game.status === "in_progress" ? t.continueGame : t.viewGame}
          <ArrowUpRight size={17} />
        </span>
      </div>
    </Link>
  );
}
