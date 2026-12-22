import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ start: vi.fn(), redirect: vi.fn(), available: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/lib/google-auth", () => ({
  appOrigin: () => "https://scorebook.example",
  googleAvailable: mocks.available,
}));
vi.mock("@/lib/supabase/server", () => ({
  serverClient: async () => ({ auth: { signInWithOAuth: mocks.start } }),
}));
import { startGoogleSignIn } from "@/lib/google-actions";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.available.mockResolvedValue(true);
  mocks.start.mockResolvedValue({ data: { url: "https://auth.example/authorize" }, error: null });
  mocks.redirect.mockImplementation(() => {
    throw new Error("NEXT_REDIRECT");
  });
});

describe("Google sign-in entry", () => {
  it.each(["pl", "en"] as const)(
    "uses the fixed %s callback and the SDK redirect",
    async (locale) => {
      await expect(startGoogleSignIn(locale)).rejects.toThrow("NEXT_REDIRECT");
      expect(mocks.start).toHaveBeenCalledWith({
        provider: "google",
        options: {
          redirectTo: `https://scorebook.example/${locale}/auth/callback`,
          queryParams: { prompt: "select_account" },
        },
      });
      expect(mocks.redirect).toHaveBeenCalledWith("https://auth.example/authorize");
    },
  );
  it("does not start a disabled provider", async () => {
    mocks.available.mockResolvedValue(false);
    expect(await startGoogleSignIn("pl")).toEqual({ ok: false, error: "googleError" });
    expect(mocks.start).not.toHaveBeenCalled();
  });
  it("keeps provider failure details out of returned UI state", async () => {
    mocks.start.mockRejectedValue(new Error("private provider detail"));
    expect(await startGoogleSignIn("en")).toEqual({ ok: false, error: "googleError" });
    expect(mocks.redirect).not.toHaveBeenCalled();
  });
});
