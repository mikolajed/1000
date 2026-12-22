import "server-only";
import { redirect } from "next/navigation";
import { serverClient, configured } from "@/lib/supabase/server";
import type { Book, Locale } from "@/lib/types";

export async function authorizedClient() {
  if (!configured()) throw new Error("not_configured");
  const client = await serverClient();
  await assertAdmin(client);
  return client;
}
export async function assertAdmin(client: Awaited<ReturnType<typeof serverClient>>) {
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error?.name === "AuthRetryableFetchError") throw new Error("genericError");
  if (!user || error) throw new Error("auth_required");
  const { data, error: policyError } = await client
    .from("app_admin")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (policyError) throw new Error("genericError");
  if (!data) throw new Error("forbidden");
}
// The public welcome and login screens never need the private book.
export async function redirectSignedInAdmin(locale: Locale) {
  if (!configured()) return;
  try {
    await authorizedClient();
  } catch {
    // Stay on the public screen. The login form can report connection errors.
    return;
  }
  redirect(`/${locale}/games`);
}

export async function requireAdmin(locale: Locale) {
  try {
    return await authorizedClient();
  } catch (error) {
    if (error instanceof Error && ["auth_required", "forbidden"].includes(error.message))
      redirect(`/${locale}/login`);
    throw error;
  }
}
export async function loadBook(locale: Locale): Promise<Book> {
  const client = await requireAdmin(locale);
  const { data, error } = await client.rpc("read_book");
  if (error || !data) throw new Error("book_unavailable");
  return data as unknown as Book;
}
