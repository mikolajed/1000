import "server-only";
import { canonicalOrigin } from "@/lib/auth-redirects";
import { configured } from "@/lib/supabase/server";

export function appOrigin() {
  return canonicalOrigin(process.env.APP_ORIGIN, process.env.NODE_ENV !== "production");
}

export async function googleAvailable(): Promise<boolean> {
  if (!configured() || !appOrigin()) return false;
  try {
    // Public Auth settings contain provider flags, never OAuth credentials.
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY! },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
    const settings = await response.json();
    return settings.external?.google === true && settings.disable_signup === true;
  } catch {
    return false;
  }
}
