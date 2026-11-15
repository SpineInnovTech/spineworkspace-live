import { describe, expect, it } from "vitest";
import { canvasRequestOrigin, publicRequestOrigin } from "./public-request-origin";

const local = { SPINE_VERCEL_SERVICES: "1", NODE_ENV: "development" };
const deployed = { VERCEL: "1", NODE_ENV: "production", VERCEL_URL: "spine-abc-team.vercel.app", VERCEL_BRANCH_URL: "spine-git-dev-team.vercel.app" };
const internal = "http://localhost:36859/api/projections/profile";
const forwarded = (host = "localhost:3000", protocol = "http", origin?: string) => new Headers({
  host: "[::1]:36859", "x-forwarded-host": host, "x-forwarded-proto": protocol, ...(origin === undefined ? {} : { origin }),
});

describe("public origin behind Vercel Services", () => {
  it("uses the public routing port for actual rewritten GET and browser POST shapes", () => {
    expect(publicRequestOrigin(forwarded(), internal, local)).toBe("http://localhost:3000");
    expect(canvasRequestOrigin(forwarded(), internal, local)).toBe("http://localhost:3000");
    expect(canvasRequestOrigin(forwarded("localhost:3000", "http", "http://localhost:3000"), internal, local)).toBe("http://localhost:3000");
    expect(publicRequestOrigin(forwarded(), undefined, local)).toBe("http://localhost:3000");
  });

  it.each(["app.spineworkspace.com", "account-success.spineworkspace.com", "spine-abc-team.vercel.app", "spine-git-dev-team.vercel.app"])("permits the exact public deployment/product host %s", (host) => {
    expect(publicRequestOrigin(forwarded(host, "https"), internal, deployed)).toBe(`https://${host}`);
  });

  it.each([
    ["evil.example", "https"], ["another-project.vercel.app", "https"], ["unknown.spineworkspace.com", "https"],
    ["app.spineworkspace.com.evil.example", "https"], ["app.spineworkspace.com", "http"],
    ["app.spineworkspace.com:444", "https"], ["user@app.spineworkspace.com", "https"],
    ["app.spineworkspace.com,evil.example", "https"], ["app.spineworkspace.com/path", "https"],
    ["app.spineworkspace.com", "https,http"], ["localhost:3000", "http"], ["gateway.internal", "https"],
  ])("refuses ambiguous or unowned forwarding metadata %s %s", (host, protocol) => {
    expect(publicRequestOrigin(forwarded(host, protocol), "https://app.spineworkspace.com/", deployed)).toBeNull();
  });

  it("refuses incomplete forwarding metadata without falling back to a different host", () => {
    expect(publicRequestOrigin(new Headers({ "x-forwarded-host": "app.spineworkspace.com" }), internal, deployed)).toBeNull();
    expect(publicRequestOrigin(new Headers({ "x-forwarded-proto": "https" }), internal, deployed)).toBeNull();
  });

  it("does not treat an explicit foreign, null, or internal Origin as the public request", () => {
    for (const origin of ["https://evil.example", "null", "http://localhost:36859", "http://localhost:3000/"]) {
      expect(canvasRequestOrigin(forwarded("localhost:3000", "http", origin), internal, local)).toBeNull();
      expect(publicRequestOrigin(forwarded("localhost:3000", "http", origin), internal, local)).toBe("http://localhost:3000");
    }
  });

  it("does not grant a preview host from a wildcard environment value", () => {
    expect(publicRequestOrigin(forwarded("other.vercel.app", "https"), internal, { ...deployed, VERCEL_URL: "*.vercel.app" })).toBeNull();
  });

  it("keeps Cloudflare direct-origin behavior and ignores forwarded metadata outside Vercel", () => {
    const headers = forwarded("evil.example", "https", "https://app.spineworkspace.com");
    expect(publicRequestOrigin(headers, "https://app.spineworkspace.com/path", {})).toBe("https://app.spineworkspace.com");
    expect(canvasRequestOrigin(headers, undefined, {})).toBe("https://app.spineworkspace.com");
  });
});
