import { NextResponse } from "next/server";
import { assertAdmin } from "@/lib/auth";
import { isLocale } from "@/lib/auth-redirects";
import { appOrigin, googleAvailable } from "@/lib/google-auth";
import { serverClient } from "@/lib/supabase/server";

export async function GET(request: Request, context: { params: Promise<{ locale: string }> }) {
  const { locale } = await context.params;
  const origin = appOrigin();
  const headers = {
    "Cache-Control": "private, no-store, max-age=0",
    "Referrer-Policy": "no-referrer",
  };
  if (!isLocale(locale)) return new Response(null, { status: 404, headers });
  if (!origin) return new Response(null, { status: 503, headers });

  const finish = (path: string) =>
    // An explicit empty fragment prevents browsers inheriting provider error fragments.
    NextResponse.redirect(`${origin}/${locale}/${path}#`, { status: 303, headers });
  const fail = (error = "googleError") => finish(`login?authError=${error}`);
  const query = new URL(request.url).searchParams;
  if (query.has("error"))
    return fail(query.get("error") === "access_denied" ? "googleCancelled" : "googleError");
  const codes = query.getAll("code");
  if (codes.length !== 1 || !codes[0] || codes[0].length > 2048 || !(await googleAvailable()))
    return fail();

  try {
    const client = await serverClient();
    const { error } = await client.auth.exchangeCodeForSession(codes[0]);
    if (error) return fail();
    try {
      // Re-verify the user and live registry with this newly exchanged session.
      await assertAdmin(client);
    } catch (error) {
      await client.auth.signOut({ scope: "local" });
      return fail(
        error instanceof Error && error.message === "forbidden" ? "forbidden" : "googleError",
      );
    }
    return finish("games");
  } catch {
    // Never echo or log codes, provider errors or session contents.
    return fail();
  }
}
