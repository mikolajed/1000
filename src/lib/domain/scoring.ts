import type { Book, Game } from "@/lib/types";

export function parsePoints(value: string): number {
  if (!/^-?(0|[1-9]\d*)$/.test(value.trim())) throw new Error("invalid_scores");
  const points = Number(value.trim());
  if (!Number.isInteger(points) || points < -2147483648 || points > 2147483647)
    throw new Error("invalid_scores");
  return points === 0 ? 0 : points;
}

export function gameTotals(book: Book, gameId: string): Record<string, number> {
  const totals: Record<string, number> = Object.fromEntries(
    book.game_players.filter((p) => p.game_id === gameId).map((p) => [p.player_id, 0]),
  );
  const eligible = new Set(
    book.rounds.filter((r) => r.game_id === gameId && !r.voided_at).map((r) => r.id),
  );
  for (const score of book.round_scores) {
    if (!eligible.has(score.round_id)) continue;
    totals[score.player_id] = (totals[score.player_id] ?? 0) + score.points;
    if (!Number.isSafeInteger(totals[score.player_id])) throw new Error("score_overflow");
  }
  return totals;
}

export function gameOutcome(book: Book, game: Game) {
  const totals = gameTotals(book, game.id);
  const max = Math.max(...Object.values(totals));
  const leaders = Object.keys(totals).filter((id) => totals[id] === max);
  return {
    totals,
    leaders,
    winner: leaders.length === 1 ? leaders[0] : null,
    draw: leaders.length > 1,
    max,
  };
}

export function playerStats(book: Book, playerId: string) {
  const gameIds = new Set(
    book.game_players.filter((p) => p.player_id === playerId).map((p) => p.game_id),
  );
  const games = book.games
    .filter((g) => g.status === "completed" && gameIds.has(g.id))
    .sort((a, b) => (b.completed_at ?? "").localeCompare(a.completed_at ?? ""));
  const results = games.map((g) => ({ game: g, ...gameOutcome(book, g) }));
  const scores = results.map((r) => r.totals[playerId]);
  const wins = results.filter((r) => r.winner === playerId).length;
  const draws = results.filter((r) => r.draw && r.leaders.includes(playerId)).length;
  const total = scores.reduce((sum, n) => sum + n, 0);
  if (!Number.isSafeInteger(total)) throw new Error("score_overflow");
  const eligibleRounds = new Set(
    book.rounds
      .filter(
        (r) => gameIds.has(r.game_id) && !r.voided_at && games.some((g) => g.id === r.game_id),
      )
      .map((r) => r.id),
  );
  const roundPoints = book.round_scores
    .filter((s) => s.player_id === playerId && eligibleRounds.has(s.round_id))
    .map((s) => s.points);
  return {
    games: games.length,
    wins,
    draws,
    total,
    rate: games.length ? (wins / games.length) * 100 : null,
    average: games.length ? total / games.length : null,
    best: scores.length ? Math.max(...scores) : null,
    bestRound: roundPoints.length ? Math.max(...roundPoints) : null,
    recent: results,
  };
}
