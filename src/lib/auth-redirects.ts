import type { Locale } from "@/lib/types";

/** Only operator configuration may choose the origin; never request headers. */
export function canonicalOrigin(value: string | undefined, allowLocal = false): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" && !(allowLocal && local && url.protocol === "http:"))
      return null;
    if (value !== url.origin && value !== `${url.origin}/`) return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function isLocale(value: string): value is Locale {
  return value === "pl" || value === "en";
}

export function googleLoginError(value: unknown): string | undefined {
  return typeof value === "string" &&
    ["googleError", "googleCancelled", "forbidden"].includes(value)
    ? value
    : undefined;
}
