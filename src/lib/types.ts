export type Locale = "pl" | "en";
export type Player = { id: string; name: string; archived_at: string | null; created_at: string };
export type Game = {
  id: string;
  name: string;
  status: "in_progress" | "completed" | "archived";
  target_score: number;
  revision: number;
  create_request_id: string;
  last_request_id: string | null;
  created_at: string;
  completed_at: string | null;
  created_txid: number;
};
export type Participant = {
  game_id: string;
  player_id: string;
  seat: number;
  name_snapshot: string;
};
export type Round = {
  id: string;
  game_id: string;
  number: number;
  request_id: string;
  last_request_id: string;
  revision: number;
  created_at: string;
  voided_at: string | null;
};
export type Score = { round_id: string; game_id: string; player_id: string; points: number };
export type Revision = {
  id: string;
  round_id: string;
  request_id: string;
  action: "create" | "correct" | "void";
  before_scores: Record<string, number> | null;
  after_scores: Record<string, number>;
  actor_id: string;
  transaction_id: number;
  created_at: string;
};
export type Book = {
  players: Player[];
  games: Game[];
  game_players: Participant[];
  rounds: Round[];
  round_scores: Score[];
  round_revisions: Revision[];
};
export type ActionResult = { ok: boolean; error?: string; id?: string };
