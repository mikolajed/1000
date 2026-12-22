import { describe, expect, it } from "vitest";
import { canonicalOrigin, googleLoginError } from "@/lib/auth-redirects";

describe("canonical authentication origin", () => {
  it("accepts the configured HTTPS origin", () => {
    expect(canonicalOrigin("https://scorebook.example/")).toBe("https://scorebook.example");
  });
  it.each([
    undefined,
    "",
    "https://scorebook.example/path",
    "https://scorebook.example/?next=evil",
    "https://scorebook.example/#fragment",
    "https://name:password@scorebook.example",
    "//evil.example",
    "javascript:alert(1)",
    " https://scorebook.example",
    "http://scorebook.example",
    "https://scorebook.example/../",
  ])("rejects malformed or non-origin configuration: %s", (value) => {
    expect(canonicalOrigin(value, true)).toBeNull();
  });
  it("permits HTTP only for explicitly allowed local development", () => {
    expect(canonicalOrigin("http://127.0.0.1:3000")).toBeNull();
    expect(canonicalOrigin("http://127.0.0.1:3000", true)).toBe("http://127.0.0.1:3000");
    expect(canonicalOrigin("http://localhost.evil:3000", true)).toBeNull();
  });
  it("only translates known callback errors", () => {
    expect(googleLoginError("googleCancelled")).toBe("googleCancelled");
    expect(googleLoginError("forbidden")).toBe("forbidden");
    expect(googleLoginError("untrusted provider text")).toBeUndefined();
    expect(googleLoginError(["googleError"])).toBeUndefined();
  });
});
