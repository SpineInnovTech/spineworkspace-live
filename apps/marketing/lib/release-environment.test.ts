import { readFileSync } from "node:fs";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

function readConfig(path: string) {
  const result = ts.parseConfigFileTextToJson(path, readFileSync(new URL(path, import.meta.url), "utf8"));
  if (result.error) throw new Error(`Invalid JSONC: ${path}`);
  return result.config;
}
const marketing = readConfig("../wrangler.jsonc");
const web = readConfig("../../web/wrangler.jsonc");
const pkg = readConfig("../package.json");
afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });

describe("release environment entry isolation", () => {
  it.each(["test", "prod"])("keeps %s signup, login and server projection requests in the same environment", async environment => {
    vi.resetModules();
    const vars = marketing.env[environment].vars as Record<string, string>;
    for (const [key, value] of Object.entries(vars)) vi.stubEnv(key, value);
    const { lensSignInUrl, lensSignUpUrl } = await import("./workspace-lenses");
    for (const build of [lensSignInUrl, lensSignUpUrl]) {
      const url = new URL(build("account-success"));
      expect(url.origin).toBe(environment === "test" ? "https://app.test.spineworkspace.com" : "https://app.spineworkspace.com");
      expect(url.searchParams.get("entry_domain")).toBe("account-success");
      expect(url.searchParams.get("next")).toBe("/workspace/work/account-success/dashboard");
      expect(web.env[environment].routes.some((route: {pattern: string}) => route.pattern === url.hostname)).toBe(true);
    }
    const {launchSolutionNavChildren, launchSolutionApexRedirect, launchSolutionById, launchSolutionHref} = await import("./launch-solutions");
    const links = launchSolutionNavChildren();
    const accountDoor = new URL(launchSolutionHref(launchSolutionById("account-success")));
    if (environment === "test") {
      expect(links.every(link => new URL(link.href).origin === vars.SPINE_WORKSPACE_APEX)).toBe(true);
      expect(accountDoor.pathname).toBe("/solutions/account-success");
      expect(accountDoor.searchParams.get("preview")).toBe("1");
      expect(launchSolutionApexRedirect("/solutions/account-success")).toBe(accountDoor.href);
    } else {
      expect(accountDoor.href).toBe("https://account-success.spineworkspace.com/");
    }
    const expectedGateway = environment === "test" ? "gateway-test" : "spineworkspace-gateway";
    for (const binding of ["GATEWAY", "PROJECTION_CANVAS"]) {
      expect(web.env[environment].services.find((service: {binding: string}) => service.binding === binding)?.service).toBe(expectedGateway);
    }
    // Next inlines public URLs during build, before Worker runtime vars exist.
    const build = pkg.scripts[`build:cf:${environment}`] as string;
    for (const key of ["WEB_APP_URL", "NEXT_PUBLIC_WEB_URL", "AUTH_ORIGIN", "NEXT_PUBLIC_AUTH_ORIGIN", "SPINE_WORKSPACE_APEX", "NEXT_PUBLIC_SPINE_WORKSPACE_APEX", "GATEWAY_URL"]) {
      expect(build.split(" ")).toContain(`${key}=${vars[key]}`);
    }
  });
});
