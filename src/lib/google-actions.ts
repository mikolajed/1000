"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/lib/auth-redirects";
import { appOrigin, googleAvailable } from "@/lib/google-auth";
import { serverClient } from "@/lib/supabase/server";
import type { ActionResult, Locale } from "@/lib/types";

export async function startGoogleSignIn(locale: Locale): Promise<ActionResult> {
  const origin = appOrigin();
  if (!isLocale(locale) || !origin || !(await googleAvailable()))
    return { ok: false, error: "googleError" };

  let destination: string;
  try {
    const client = await serverClient();
    // The SSR client writes the PKCE verifier to the action's response cookies.
    const { data, error } = await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/${locale}/auth/callback`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error || !data.url) return { ok: false, error: "googleError" };
    destination = data.url;
  } catch {
    return { ok: false, error: "googleError" };
  }
  redirect(destination);
}
