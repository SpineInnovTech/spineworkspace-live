import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe("Vercel frontend route ownership", () => {
  it("sends preview marketplace entry to Web while retaining whole-host ownership and the private Gateway", () => {
    const config = JSON.parse(readFileSync(new URL("../../../vercel.json", import.meta.url), "utf8"));
    const routes = config.rewrites as Array<{ source: string; has?: Array<{ type: string; value: string }>; destination: { service: string } }>;
    const marketplaceIndex = routes.findIndex((route) => route.source === "/marketplace");
    expect(marketplaceIndex).toBeGreaterThan(-1);
    expect(routes[marketplaceIndex].destination.service).toBe("web");
    expect(marketplaceIndex).toBeGreaterThan(routes.findLastIndex((route) => route.has?.some((condition) => condition.type === "host")));
    expect(marketplaceIndex).toBeLessThan(routes.findIndex((route) => route.source === "/(.*)"));
    expect(routes.find((route) => route.source === "/marketplace/index.json")?.destination.service).toBe("web");
    expect(routes.some((route) => route.destination.service === "gateway")).toBe(false);
  });

  it("keeps each build's Next assets separate and contact calls on the local route", async () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "1");
    vi.stubEnv("VERCEL_ENV", "preview");
    const marketing = (await import("../next.config.mjs")).default;
    const web = (await import("../../web/next.config.mjs")).default;
    expect(marketing.assetPrefix).toBe("/_marketing");
    expect(web.assetPrefix).toBe("/_web");
    expect(await marketing.rewrites()).toContainEqual({ source: "/_marketing/:path*", destination: "/:path*" });
    expect(await web.rewrites()).toContainEqual({ source: "/_web/:path*", destination: "/:path*" });
    expect(marketing.env.NEXT_PUBLIC_CONTACT_FORM_ACTION).toBe("/api/marketing/contact");
    expect(marketing.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW).toBe("1");
    expect(Object.keys(marketing.env)).not.toContain("GATEWAY_INTERNAL_URL");
  });

  it("retains the existing Cloudflare build behavior", async () => {
    vi.stubEnv("SPINE_VERCEL_SERVICES", "");
    vi.stubEnv("VERCEL", "");
    const marketing = (await import("../next.config.mjs")).default;
    const web = (await import("../../web/next.config.mjs")).default;
    expect(marketing.assetPrefix).toBeUndefined();
    expect(web.assetPrefix).toBeUndefined();
    expect(await marketing.rewrites()).toEqual([]);
    expect(marketing.env.NEXT_PUBLIC_CONTACT_FORM_ACTION).toContain("/api/v1/public/contact");
    expect(marketing.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW).toBe("0");
  });

  it("does not turn Vercel production links into relative preview links", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_ENV", "production");
    const marketing = (await import("../next.config.mjs")).default;
    expect(marketing.env.NEXT_PUBLIC_SPINE_VERCEL_PREVIEW).toBe("0");
  });

  it("uses full navigation for the Web app and the prefixed Marketing platform page", async () => {
    vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "1");
    const Link = (await import("../components/marketing-link")).default;
    expect(renderToStaticMarkup(createElement(Link, { href: "/platform/twin", prefetch: true }, "Twin")))
      .toBe('<a href="/_marketing/platform/twin">Twin</a>');
    expect(renderToStaticMarkup(createElement(Link, { href: "/signup?entry_domain=account-success" }, "Start")))
      .toBe('<a href="/signup?entry_domain=account-success">Start</a>');
  });

  it("keeps server and browser active navigation identical after a service rewrite", async () => {
    vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "1");
    const { marketingPathname } = await import("./vercel-preview");
    expect(marketingPathname("/_marketing/platform/twin")).toBe(marketingPathname("/platform/twin"));
    expect(marketingPathname("/_marketing")).toBe("/");
    expect(marketingPathname("/_marketing-other/platform")).toBe("/_marketing-other/platform");
    vi.stubEnv("NEXT_PUBLIC_SPINE_VERCEL_PREVIEW", "0");
    expect(marketingPathname("/_marketing/platform")).toBe("/_marketing/platform");
  });

  it("renders solution paths on an exact deployment host without a production redirect", async () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_URL", "spine-review.vercel.app");
    const { middleware } = await import("../proxy");
    const response = middleware(new NextRequest("https://spine-review.vercel.app/solutions/account-success?preview=1", {
      headers: { host: "spine-review.vercel.app" },
    }));
    expect(response.headers.get("location")).toBeNull();
  });
});
