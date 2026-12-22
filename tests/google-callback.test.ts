import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const mocks = vi.hoisted(() => ({
  exchange: vi.fn(),
  getUser: vi.fn(),
  signOut: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
  available: vi.fn(),
  origin: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({
  configured: () => true,
  serverClient: async () => ({
    auth: {
      exchangeCodeForSession: mocks.exchange,
      getUser: mocks.getUser,
      signOut: mocks.signOut,
    },
    from: mocks.from,
  }),
}));
vi.mock("@/lib/google-auth", () => ({ googleAvailable: mocks.available, appOrigin: mocks.origin }));
import { GET } from "@/app/[locale]/auth/callback/route";

function callback(query = "code=synthetic-code", locale = "pl") {
  return GET(
    new Request(`https://untrusted.example/${locale}/auth/callback?${query}`, {
      headers: { "x-forwarded-host": "untrusted.example" },
    }),
    { params: Promise.resolve({ locale }) },
  );
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.origin.mockReturnValue("https://scorebook.example");
  mocks.available.mockResolvedValue(true);
  mocks.exchange.mockResolvedValue({ error: null });
  mocks.getUser.mockResolvedValue({ data: { user: { id: "synthetic-owner" } }, error: null });
  mocks.from.mockReturnValue({ select: mocks.select });
  mocks.select.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ maybeSingle: mocks.maybeSingle });
  mocks.maybeSingle.mockResolvedValue({ data: { user_id: "synthetic-owner" }, error: null });
  mocks.signOut.mockResolvedValue({ error: null });
});

describe("Google callback and administrator boundary", () => {
  it.each(["pl", "en"])(
    "opens only the %s game list after verified registry membership",
    async (locale) => {
      const response = await callback("code=synthetic-code&next=https://evil.example", locale);
      expect(response.status).toBe(303);
      expect(response.headers.get("location")).toBe(`https://scorebook.example/${locale}/games#`);
      expect(mocks.exchange).toHaveBeenCalledWith("synthetic-code");
      expect(mocks.getUser).toHaveBeenCalledOnce();
      expect(mocks.from).toHaveBeenCalledWith("app_admin");
      expect(mocks.eq).toHaveBeenCalledWith("user_id", "synthetic-owner");
      expect(response.headers.get("cache-control")).toContain("no-store");
      expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    },
  );
  it("denies another verified account regardless of editable metadata", async () => {
    mocks.getUser.mockResolvedValue({
      data: { user: { id: "synthetic-outsider", user_metadata: { admin: true } } },
      error: null,
    });
    mocks.maybeSingle.mockResolvedValue({ data: null, error: null });
    const response = await callback();
    expect(mocks.eq).toHaveBeenCalledWith("user_id", "synthetic-outsider");
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(response.headers.get("location")).toBe(
      "https://scorebook.example/pl/login?authError=forbidden#",
    );
  });
  it("does not trust an exchanged session without server identity verification", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: new Error("expired") });
    const response = await callback();
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.signOut).toHaveBeenCalledOnce();
    expect(response.headers.get("location")).toContain("login?authError=googleError");
  });
  it("fails closed when the registry cannot be read", async () => {
    mocks.maybeSingle.mockResolvedValue({ data: null, error: new Error("unavailable") });
    expect((await callback()).headers.get("location")).toContain("login?authError=googleError");
    expect(mocks.signOut).toHaveBeenCalledOnce();
  });
  it("rejects an invalid/expired code without exposing provider details", async () => {
    mocks.exchange.mockResolvedValue({ error: new Error("private provider detail") });
    const response = await callback();
    expect(mocks.getUser).not.toHaveBeenCalled();
    expect(response.headers.get("location")).toBe(
      "https://scorebook.example/pl/login?authError=googleError#",
    );
  });
  it.each(["", "code=", "code=one&code=two"])(
    "rejects absent or ambiguous codes: %s",
    async (query) => {
      expect((await callback(query)).headers.get("location")).toContain(
        "login?authError=googleError",
      );
      expect(mocks.exchange).not.toHaveBeenCalled();
    },
  );
  it("handles cancelled consent locally without echoing any callback input", async () => {
    const response = await callback(
      "error=access_denied&error_description=private&next=//evil.example",
      "en",
    );
    expect(response.headers.get("location")).toBe(
      "https://scorebook.example/en/login?authError=googleCancelled#",
    );
    expect(mocks.exchange).not.toHaveBeenCalled();
  });
  it("explicitly clears inherited provider error fragments", async () => {
    const response = await callback(
      "error=server_error&error_description=synthetic-private-detail",
    );
    const destination = response.headers.get("location")!;
    expect(destination).toBe("https://scorebook.example/pl/login?authError=googleError#");
    expect(destination).not.toContain("synthetic-private-detail");
    expect(mocks.exchange).not.toHaveBeenCalled();
  });
  it("rejects requests when the provider is disabled", async () => {
    mocks.available.mockResolvedValue(false);
    expect((await callback()).headers.get("location")).toContain("login?authError=googleError");
    expect(mocks.exchange).not.toHaveBeenCalled();
  });
  it("does not fall back to request headers when its origin is missing", async () => {
    mocks.origin.mockReturnValue(null);
    expect((await callback()).status).toBe(503);
    expect(mocks.exchange).not.toHaveBeenCalled();
  });
  it("rejects unsupported callback locales", async () => {
    expect((await callback("code=synthetic-code", "de")).status).toBe(404);
    expect(mocks.exchange).not.toHaveBeenCalled();
  });
});
