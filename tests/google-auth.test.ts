import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ configured: () => true }));
import { googleAvailable } from "@/lib/google-auth";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
describe("Google provider availability", () => {
  it.each([
    [{ external: { google: true }, disable_signup: true }, true],
    [{ external: { google: false }, disable_signup: true }, false],
    [{ external: { google: true }, disable_signup: false }, false],
    [{}, false],
  ])("exposes login only with Google enabled and signup disabled", async (settings, expected) => {
    vi.stubEnv("APP_ORIGIN", "https://scorebook.example");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://auth.example");
    const fetcher = vi.fn().mockResolvedValue(Response.json(settings));
    vi.stubGlobal("fetch", fetcher);
    expect(await googleAvailable()).toBe(expected);
    expect(fetcher.mock.calls[0][1].cache).toBe("no-store");
  });
  it("hides Google on a provider outage", async () => {
    vi.stubEnv("APP_ORIGIN", "https://scorebook.example");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("unavailable")));
    expect(await googleAvailable()).toBe(false);
  });
});
