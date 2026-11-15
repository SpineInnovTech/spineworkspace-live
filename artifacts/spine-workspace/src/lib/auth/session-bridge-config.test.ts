import { describe, expect, it } from "vitest";
import { sessionBridgeHeaders, sessionBridgeOrigins } from "./session-bridge-config";
import { NextRequest } from "next/server";
import { proxy } from "../../proxy";

 describe("canonical session bridge embedding", () => {
  it("allows only exact configured secure origins and no wildcard/path/credentials", () => {
    expect(sessionBridgeOrigins({ NODE_ENV: "production", PLATFORM_CONSOLE_URL: "https://platform.example.test", SESSION_BRIDGE_ALLOWED_ORIGINS: "https://frontend.example.test,*,http://localhost:3013,https://user:pass@bad.test,https://bad.test/path,https://bad.test?token=x,https://platform.example.test" }))
      .toEqual(["https://platform.example.test", "https://frontend.example.test"]);
    expect(sessionBridgeOrigins({ NODE_ENV: "development", PLATFORM_CONSOLE_URL: "http://localhost:3013" })).toEqual(["http://localhost:3013"]);
  });
  it("restricts embedding and caching even with no configured frontend", () => {
    expect(sessionBridgeHeaders([])).toMatchObject({ "Content-Security-Policy": "frame-ancestors 'self'", "Cache-Control": "private, no-store" });
  });
  it("applies bridge headers only at the exact public bridge path", async () => {
    const original = process.env.PLATFORM_CONSOLE_URL;
    process.env.PLATFORM_CONSOLE_URL = "https://platform.example.test";
    try {
      const response = await proxy(new NextRequest("https://app.spineworkspace.com/auth/session-bridge", { headers: { host: "app.spineworkspace.com" } }));
      expect(response.headers.get("content-security-policy")).toBe("frame-ancestors 'self' https://platform.example.test");
      expect(response.headers.get("x-frame-options")).toBeNull();
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      const other = await proxy(new NextRequest("https://app.spineworkspace.com/auth/session-bridge-other", { headers: { host: "app.spineworkspace.com" } }));
      expect(other.headers.get("content-security-policy") ?? "").not.toContain("https://platform.example.test");
    } finally { if (original === undefined) delete process.env.PLATFORM_CONSOLE_URL; else process.env.PLATFORM_CONSOLE_URL = original; }
  });
});
