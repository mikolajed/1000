"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authorizedClient } from "@/lib/auth";
import { serverClient, configured } from "@/lib/supabase/server";
import { parsePoints } from "@/lib/domain/scoring";
import type { ActionResult, Locale } from "@/lib/types";

const id = z.uuid();
const localeSchema = z.enum(["pl", "en"]);
const knownErrors = [
  "forbidden",
  "auth_required",
  "stale_revision",
  "game_read_only",
  "invalid_scores",
  "invalid_participants",
  "empty_game",
  "not_found",
  "request_reused",
];
function safeError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String(error.message)
        : "";
  return knownErrors.find((code) => message.includes(code)) ?? "genericError";
}
async function mutate(operation: () => Promise<string | void>): Promise<ActionResult> {
  try {
    const result = await operation();
    revalidatePath("/", "layout");
    return { ok: true, id: result || undefined };
  } catch (error) {
    return { ok: false, error: safeError(error) };
  }
}
export async function login(
  locale: Locale,
  email: string,
  password: string,
): Promise<ActionResult> {
  if (!localeSchema.safeParse(locale).success || !configured())
    return { ok: false, error: "genericError" };
  const parsed = z
    .object({ email: z.email().max(254), password: z.string().min(1).max(1024) })
    .safeParse({ email: email.trim(), password });
  if (!parsed.success) return { ok: false, error: "loginError" };
  try {
    const client = await serverClient();
    const { error } = await client.auth.signInWithPassword(parsed.data);
    if (error) return { ok: false, error: "loginError" };
    try {
      await authorizedClient();
    } catch {
      await client.auth.signOut();
      return { ok: false, error: "forbidden" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "loginError" };
  }
}
export async function signOut(locale: Locale) {
  const valid = localeSchema.parse(locale);
  const client = await serverClient();
  await client.auth.signOut();
  revalidatePath("/", "layout");
  redirect(`/${valid}/login`);
}
export async function setLocale(locale: Locale) {
  const valid = localeSchema.parse(locale);
  (await cookies()).set("scorebook-locale", valid, {
    path: "/",
    sameSite: "lax",
    maxAge: 31536000,
    secure: process.env.NODE_ENV === "production",
  });
}
export async function savePlayer(input: {
  id: string;
  name: string;
  archived?: boolean;
  create?: boolean;
}) {
  return mutate(async () => {
    const parsed = z
      .object({
        id,
        name: z.string().trim().min(1).max(40),
        archived: z.boolean().optional(),
        create: z.boolean().optional(),
      })
      .parse(input);
    const client = await authorizedClient();
    const row = {
      name: parsed.name,
      ...(parsed.archived !== undefined
        ? { archived_at: parsed.archived ? new Date().toISOString() : null }
        : {}),
    };
    const query = parsed.create
      ? client
          .from("players")
          .upsert({ id: parsed.id, ...row }, { onConflict: "id", ignoreDuplicates: true })
      : client.from("players").update(row).eq("id", parsed.id);
    const { error } = await query;
    if (error) throw error;
    return parsed.id;
  });
}
export async function createGame(input: {
  requestId: string;
  players: string[];
  name: string;
  target: number;
}) {
  return mutate(async () => {
    const parsed = z
      .object({
        requestId: id,
        players: z
          .array(id)
          .min(2)
          .max(4)
          .refine((a) => new Set(a).size === a.length),
        name: z.string().trim().max(80),
        target: z.number().int().min(1).max(2147483647),
      })
      .safeParse(input);
    if (!parsed.success) throw new Error("invalid_participants");
    const client = await authorizedClient();
    const { data, error } = await client.rpc("create_game", {
      p_request_id: parsed.data.requestId,
      p_players: parsed.data.players,
      p_name: parsed.data.name,
      p_target: parsed.data.target,
    });
    if (error) throw error;
    return String(data);
  });
}
export async function saveRound(input: {
  gameId: string;
  revision: number;
  requestId: string;
  scores: Record<string, string>;
  roundId?: string;
  void?: boolean;
}) {
  return mutate(async () => {
    const parsed = z
      .object({
        gameId: id,
        revision: z.number().int().nonnegative(),
        requestId: id,
        scores: z.record(id, z.string()),
        roundId: id.optional(),
        void: z.boolean().optional(),
      })
      .safeParse(input);
    if (!parsed.success) throw new Error("invalid_scores");
    const scores = Object.fromEntries(
      Object.entries(parsed.data.scores).map(([playerId, value]) => [playerId, parsePoints(value)]),
    );
    const client = await authorizedClient();
    const { data, error } = await client.rpc("save_round", {
      p_game_id: parsed.data.gameId,
      p_expected_revision: parsed.data.revision,
      p_request_id: parsed.data.requestId,
      p_scores: scores,
      ...(parsed.data.roundId ? { p_round_id: parsed.data.roundId } : {}),
      p_void: parsed.data.void ?? false,
    });
    if (error) throw error;
    return String(data);
  });
}
export async function changeGame(input: {
  gameId: string;
  revision: number;
  requestId: string;
  action: "complete" | "reopen" | "archive" | "restore";
}) {
  return mutate(async () => {
    const parsed = z
      .object({
        gameId: id,
        revision: z.number().int().nonnegative(),
        requestId: id,
        action: z.enum(["complete", "reopen", "archive", "restore"]),
      })
      .parse(input);
    const client = await authorizedClient();
    const { data, error } = await client.rpc("change_game", {
      p_game_id: parsed.gameId,
      p_expected_revision: parsed.revision,
      p_request_id: parsed.requestId,
      p_action: parsed.action,
    });
    if (error) throw error;
    return String(data);
  });
}
