import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";

// Deliberately local-only. This script creates synthetic accounts and records.
const config = JSON.parse(
  execFileSync("node_modules/.bin/supabase", ["status", "-o", "json"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }),
);
const url = config.API_URL;
assert.equal(new URL(url).hostname, "127.0.0.1", "Tests must never target a hosted project");
assert.equal(new URL(config.DB_URL).hostname, "127.0.0.1");
const pool = new pg.Pool({ connectionString: config.DB_URL });
const adminApi = createClient(url, config.SECRET_KEY ?? config.SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const email = `admin-${randomUUID()}@example.test`;
const password = randomBytes(32).toString("base64url") + "!7aA";
const { data: admin, error: accountError } = await adminApi.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});
if (accountError) throw accountError;
const { data: other, error: otherError } = await adminApi.auth.admin.createUser({
  email: `other-${randomUUID()}@example.test`,
  password,
  email_confirm: true,
});
if (otherError) throw otherError;
await pool.query(
  "insert into public.app_admin(singleton,user_id) values(true,$1) on conflict(singleton) do update set user_id=excluded.user_id",
  [admin.user.id],
);
let checks = 0;
async function asUser(userId, operation) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("set local role authenticated");
    await c.query("select set_config('request.jwt.claims',$1,true)", [
      JSON.stringify({ sub: userId, role: "authenticated" }),
    ]);
    const result = await operation(c);
    await c.query("commit");
    return result;
  } catch (error) {
    await c.query("rollback");
    throw error;
  } finally {
    c.release();
  }
}
const asAdmin = (operation) => asUser(admin.user.id, operation);
async function check(name, operation) {
  await operation();
  checks++;
  console.log(`PASS ${name}`);
}
async function rpc(name, args) {
  return asAdmin(
    async (c) =>
      (
        await c.query(
          `select public.${name}(${args.map((_, i) => `$${i + 1}`).join(",")}) as result`,
          args,
        )
      ).rows[0].result,
  );
}
const book = () => rpc("read_book", []);
let gameId;
const players = [randomUUID(), randomUUID(), randomUUID()];
const getGame = async () => (await book()).games.find((g) => g.id === gameId);
const save = async (values, extra = {}) =>
  rpc("save_round", [
    gameId,
    (await getGame()).revision,
    randomUUID(),
    values,
    ...(extra.roundId ? [extra.roundId, Boolean(extra.void)] : []),
  ]);
try {
  await check("anonymous Data API reads and RPC calls are denied", async () => {
    for (const endpoint of ["players", "rpc/read_book"]) {
      const r = await fetch(`${url}/rest/v1/${endpoint}`, {
        headers: { apikey: config.PUBLISHABLE_KEY ?? config.ANON_KEY },
        method: endpoint.startsWith("rpc") ? "POST" : "GET",
      });
      assert.ok([401, 403].includes(r.status));
    }
  });
  await check("other signed-in users cannot see or write records", async () => {
    assert.deepEqual(
      await asUser(
        other.user.id,
        async (c) => (await c.query("select * from public.players")).rows,
      ),
      [],
    );
    await assert.rejects(
      asUser(other.user.id, (c) =>
        c.query("select public.create_game($1,$2)", [randomUUID(), players]),
      ),
      /forbidden/,
    );
  });
  await asAdmin((c) =>
    c.query(
      "insert into public.players(id,name) values($1,'Ana'),($2,'Ben'),($3,'Chris')",
      players,
    ),
  );
  gameId = await rpc("create_game", [randomUUID(), players, "Database verification", 1000]);
  const scores = (values) => Object.fromEntries(players.map((id, i) => [id, values[i]]));
  let first, second, requestId;
  await check("integer round is atomic and retry creates exactly one round", async () => {
    requestId = randomUUID();
    const revision = (await getGame()).revision;
    const args = [gameId, revision, requestId, scores([67, 33, -100])];
    first = await rpc("save_round", args);
    assert.equal(await rpc("save_round", args), first);
    assert.equal((await book()).rounds.filter((r) => r.game_id === gameId).length, 1);
  });
  await check("different payload cannot reuse a committed request", async () => {
    await assert.rejects(
      rpc("save_round", [gameId, 0, requestId, scores([68, 33, -100])]),
      /request_reused/,
    );
  });
  second = await save(scores([41, -103, 80]));
  await check("exact signed totals persist", async () => {
    const r = await asAdmin((c) =>
      c.query(
        "select player_id,sum(points)::integer total from public.round_scores where game_id=$1 group by player_id",
        [gameId],
      ),
    );
    assert.deepEqual(
      Object.fromEntries(r.rows.map((x) => [x.player_id, x.total])),
      scores([108, -70, -20]),
    );
  });
  await check("partial and fractional score maps are rejected", async () => {
    await assert.rejects(save({ [players[0]]: 3 }), /invalid_scores/);
    await assert.rejects(save(scores([1.5, 20, 30])), /invalid_scores/);
  });
  await check("direct partial table write rolls back at commit", async () => {
    await assert.rejects(
      asAdmin((c) =>
        c.query(
          "insert into public.rounds(game_id,number,request_id,last_request_id) values($1,99,$2,$2)",
          [gameId, randomUUID()],
        ),
      ),
      /incomplete_round/,
    );
    assert.equal(
      (await book()).rounds.some((r) => r.game_id === gameId && r.number === 99),
      false,
    );
  });
  await check("roster cannot be changed after creation", async () => {
    await assert.rejects(
      asAdmin((c) =>
        c.query("update public.game_players set seat=3 where game_id=$1 and player_id=$2", [
          gameId,
          players[0],
        ]),
      ),
      /immutable_roster/,
    );
  });
  await check("correction keeps original values and exact new values", async () => {
    await save(scores([66, 33, -100]), { roundId: first });
    const b = await book();
    const h = b.round_revisions.find((h) => h.round_id === first && h.action === "correct");
    assert.equal(h.before_scores[players[0]], 67);
    assert.equal(h.after_scores[players[0]], 66);
  });
  await check("direct score edit without a new audited operation is denied", async () => {
    await assert.rejects(
      asAdmin((c) =>
        c.query("update public.round_scores set points=7 where round_id=$1 and player_id=$2", [
          first,
          players[0],
        ]),
      ),
      /round_operation_required/,
    );
  });
  await check("history cannot be rewritten directly", async () => {
    const r = await asAdmin((c) =>
      c.query(
        "update public.round_revisions set after_scores='{}' where round_id=$1 returning id",
        [first],
      ),
    );
    assert.equal(r.rowCount, 0);
  });
  await check("void retains scores and excludes the round", async () => {
    await save({}, { roundId: second, void: true });
    const b = await book();
    assert.ok(b.rounds.find((r) => r.id === second).voided_at);
    assert.equal(b.round_scores.filter((s) => s.round_id === second).length, 3);
  });
  await check("completed games reject RPC and direct score writes", async () => {
    await rpc("change_game", [gameId, (await getGame()).revision, randomUUID(), "complete"]);
    await assert.rejects(save(scores([1, 2, 3])), /game_read_only/);
    await assert.rejects(
      asAdmin((c) =>
        c.query("update public.round_scores set points=7 where round_id=$1 and player_id=$2", [
          first,
          players[0],
        ]),
      ),
      /game_read_only/,
    );
  });
  await check("reopen, archive and restore preserve history", async () => {
    for (const action of ["reopen", "archive", "restore"])
      await rpc("change_game", [gameId, (await getGame()).revision, randomUUID(), action]);
    assert.equal((await getGame()).status, "in_progress");
    assert.equal((await getGame()).completed_at, null);
  });
  await check("concurrent saves reject a stale revision without partial rows", async () => {
    const revision = (await getGame()).revision;
    const results = await Promise.allSettled(
      [1, 2].map(() => rpc("save_round", [gameId, revision, randomUUID(), scores([5, 6, 7])])),
    );
    assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
    assert.match(results.find((r) => r.status === "rejected").reason.message, /stale_revision/);
  });
  await check("empty game cannot finish", async () => {
    const empty = await rpc("create_game", [randomUUID(), players, "Empty", 1000]);
    await assert.rejects(rpc("change_game", [empty, 0, randomUUID(), "complete"]), /empty_game/);
  });
  await check("revocation takes effect for an existing identity", async () => {
    await pool.query("delete from public.app_admin");
    await assert.rejects(book(), /forbidden/);
    await pool.query("insert into public.app_admin(user_id) values($1)", [admin.user.id]);
  });
  writeFileSync(
    "scripts/test-fixtures.local.json",
    JSON.stringify({
      email,
      password,
      adminId: admin.user.id,
      otherId: other.user.id,
      gameId,
      players,
      apiUrl: url,
      publishableKey: config.PUBLISHABLE_KEY ?? config.ANON_KEY,
    }),
    { mode: 0o600 },
  );
  writeFileSync(
    ".env.local",
    `NEXT_PUBLIC_SUPABASE_URL=${url}\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${config.PUBLISHABLE_KEY ?? config.ANON_KEY}\nAPP_ORIGIN=http://127.0.0.1:3000\n`,
  );
  console.log(`${checks} database checks passed; synthetic browser fixture is ready.`);
} finally {
  await pool.end();
}
