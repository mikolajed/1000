import { describe, expect, it } from "vitest";
import { gameOutcome, gameTotals, parsePoints, playerStats } from "@/lib/domain/scoring";
import type { Book, Game } from "@/lib/types";

const game: Game = {
  id: "game",
  name: "Test",
  status: "completed",
  target_score: 1000,
  revision: 0,
  create_request_id: "request",
  last_request_id: null,
  created_at: "2026-01-01T00:00:00Z",
  completed_at: "2026-01-01T01:00:00Z",
  created_txid: 1,
};
function fixture(): Book {
  return {
    players: [],
    games: [{ ...game }],
    game_players: ["a", "b", "c"].map((id, seat) => ({
      game_id: "game",
      player_id: id,
      seat,
      name_snapshot: id,
    })),
    rounds: [1, 2].map((n) => ({
      id: `r${n}`,
      game_id: "game",
      number: n,
      request_id: `request${n}`,
      last_request_id: `request${n}`,
      revision: 0,
      created_at: game.created_at,
      voided_at: null,
    })),
    round_scores: [
      [67, 33, -100],
      [41, -103, 80],
    ].flatMap((values, i) =>
      values.map((points, j) => ({
        round_id: `r${i + 1}`,
        game_id: "game",
        player_id: ["a", "b", "c"][j],
        points,
      })),
    ),
    round_revisions: [],
  };
}
describe("integer score input", () => {
  it.each(["67", "-103", "0", "-0", "2147483647", "-2147483648"])("keeps %s exact", (value) =>
    expect(parsePoints(value)).toBe(Number(value) || 0),
  );
  it.each(["", " ", "1.5", "1e3", "12x", "1,5", "+5", "01", "2147483648", "-2147483649"])(
    "rejects %s without truncating",
    (value) => expect(() => parsePoints(value)).toThrow("invalid_scores"),
  );
});
describe("source scores and statistics", () => {
  it("sums signed points without rounding", () =>
    expect(gameTotals(fixture(), "game")).toEqual({ a: 108, b: -70, c: -20 }));
  it("recalculates after correction and void", () => {
    const b = fixture();
    b.round_scores[0].points = 66;
    expect(gameTotals(b, "game").a).toBe(107);
    b.rounds[1].voided_at = game.created_at;
    expect(gameTotals(b, "game")).toEqual({ a: 66, b: 33, c: -100 });
  });
  it("awards one winner, counts completed games and excludes reopened/archived games", () => {
    const b = fixture();
    expect(playerStats(b, "a")).toMatchObject({
      games: 1,
      wins: 1,
      draws: 0,
      total: 108,
      average: 108,
      rate: 100,
      best: 108,
      bestRound: 67,
    });
    b.games[0].status = "in_progress";
    expect(playerStats(b, "a")).toMatchObject({ games: 0, wins: 0, best: null, rate: null });
    b.games[0].status = "archived";
    expect(playerStats(b, "a").games).toBe(0);
  });
  it("records a draw without assigning a win", () => {
    const b = fixture();
    b.round_scores[1].points = 108;
    b.round_scores[4].points = 0;
    const out = gameOutcome(b, b.games[0]);
    expect(out).toMatchObject({ winner: null, draw: true, leaders: ["a", "b"] });
    expect(playerStats(b, "a")).toMatchObject({ wins: 0, draws: 1, rate: 0 });
  });
  it("does not replace negative best scores with zero", () => {
    const b = fixture();
    b.round_scores[0].points = -40;
    b.round_scores[3].points = -10;
    expect(playerStats(b, "a")).toMatchObject({ best: -50, bestRound: -10, total: -50 });
  });
  it("shows empty samples separately from zero scores", () => {
    const b = fixture();
    b.games = [];
    expect(playerStats(b, "a")).toMatchObject({
      games: 0,
      total: 0,
      average: null,
      best: null,
      bestRound: null,
      rate: null,
    });
  });
});
