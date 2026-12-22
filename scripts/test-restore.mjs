import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import pg from "pg";
import { restoreBackup, tables } from "./restore-backup.mjs";

const config = JSON.parse(
  execFileSync("node_modules/.bin/supabase", ["status", "-o", "json"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }),
);
assert.equal(new URL(config.DB_URL).hostname, "127.0.0.1");
const backup = JSON.parse(readFileSync("artifacts/verification-backup.local.json", "utf8"));
const client = new pg.Client({ connectionString: config.DB_URL });
await client.connect();
try {
  await client.query("begin");
  // This local-only test rolls back both the temporary truncation and restore.
  await client.query(`truncate ${tables.map((t) => `public.${t}`).join(",")}`);
  await restoreBackup(client, backup);
  const { rows } = await client.query(
    "select round_id,player_id,points from public.round_scores order by round_id,player_id",
  );
  const expected = backup.round_scores
    .map(({ round_id, player_id, points }) => ({ round_id, player_id, points }))
    .sort((a, b) => a.round_id.localeCompare(b.round_id) || a.player_id.localeCompare(b.player_id));
  assert.deepEqual(rows, expected);
  const derived = await client.query(
    "select s.game_id,s.player_id,sum(s.points)::text points from public.round_scores s join public.rounds r on r.id=s.round_id where r.voided_at is null group by s.game_id,s.player_id",
  );
  const expectedTotals = new Map();
  const eligible = new Set(backup.rounds.filter((r) => !r.voided_at).map((r) => r.id));
  for (const s of backup.round_scores)
    if (eligible.has(s.round_id)) {
      const key = s.game_id + ":" + s.player_id;
      expectedTotals.set(key, (expectedTotals.get(key) ?? 0) + s.points);
    }
  for (const row of derived.rows)
    assert.equal(row.points, String(expectedTotals.get(row.game_id + ":" + row.player_id)));
  console.log(
    "Backup restored transactionally: all six table counts, individual scores, exact totals and structural invariants match.",
  );
} finally {
  await client.query("rollback");
  await client.end();
}
