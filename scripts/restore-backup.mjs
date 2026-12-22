import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import pg from "pg";

export const tables = [
  "players",
  "games",
  "game_players",
  "rounds",
  "round_scores",
  "round_revisions",
];
export async function restoreBackup(client, backup) {
  assert.equal(backup.schemaVersion, 1, "Unsupported backup version");
  for (const table of tables) {
    assert.ok(Array.isArray(backup[table]), `Missing ${table} array`);
    const { rows } = await client.query(`select count(*)::integer n from public.${table}`);
    assert.equal(rows[0].n, 0, `Restore requires empty ${table}; never overwrite existing records`);
  }
  // Trusted operator only; foreign keys/check constraints remain enabled.
  // Existing Auth actor IDs must still exist. Auth accounts are not exported.
  for (const table of tables)
    await client.query(`alter table public.${table} disable trigger user`);
  for (const table of tables) {
    if (backup[table].length)
      await client.query(
        `insert into public.${table} select * from jsonb_populate_recordset(null::public.${table},$1::jsonb)`,
        [JSON.stringify(backup[table])],
      );
  }
  for (const table of tables) await client.query(`alter table public.${table} enable trigger user`);
  const { rows: invalid } = await client.query(`
    select id from public.games g where (select count(*) from public.game_players gp where gp.game_id=g.id) not between 2 and 4
    union all
    select id from public.rounds r where (select count(*) from public.round_scores s where s.round_id=r.id) <> (select count(*) from public.game_players gp where gp.game_id=r.game_id)
    union all
    select id from public.games g where status='completed' and not exists(select 1 from public.rounds r where r.game_id=g.id and r.voided_at is null)
  `);
  assert.equal(
    invalid.length,
    0,
    "Backup contains an invalid roster, partial round or empty completed game",
  );
  for (const table of tables) {
    const { rows } = await client.query(`select count(*)::integer n from public.${table}`);
    assert.equal(rows[0].n, backup[table].length, `${table} count mismatch`);
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [filename, databaseUrl] = process.argv.slice(2);
  if (!filename || !databaseUrl)
    throw new Error(
      "Usage: node scripts/restore-backup.mjs <export.json> <local-staging-database-url>",
    );
  if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(databaseUrl).hostname))
    throw new Error(
      "This helper is staging-only; production replacement needs a reviewed operator procedure",
    );
  const client = new pg.Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query("begin");
    await restoreBackup(client, JSON.parse(readFileSync(filename, "utf8")));
    await client.query("commit");
    console.log(
      "Restored backup into an empty local staging database; counts and invariants verified.",
    );
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    await client.end();
  }
}
