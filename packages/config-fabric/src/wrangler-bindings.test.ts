import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { findPlatformConfigRoot, resolvePlatformConfiguration } from "@spineworkspace/config/platform-config";

import {
  compileGatewayServiceBindings,
  parseWranglerTestServiceBinding,
  resolveWorkerDeployment,
} from "./wrangler-bindings.ts";

describe("wrangler-bindings", () => {
  it("does not emit PROJECTION_AUTHORITY external binding (gateway ctx.exports loopback)", () => {
    const { effective } = resolvePlatformConfiguration({
      spineEnv: "test",
      deployment: "cloudflare-test",
      configRoot: findPlatformConfigRoot(),
    });
    const bindings = compileGatewayServiceBindings(effective);
    expect(bindings.find((b) => b.binding === "PROJECTION_AUTHORITY")).toBeUndefined();
    expect(resolveWorkerDeployment(effective.workers, "projection_authority")).toBe("projection-test");
  });

  it("resolveWorkerDeployment accepts flat string workers map", () => {
    expect(resolveWorkerDeployment({ gateway: "gateway-test" }, "gateway")).toBe("gateway-test");
  });

  it("parseWranglerTestServiceBinding reads PROJECTION_AUDIENCE on test", () => {
    const repoRoot = findPlatformConfigRoot();
    const wrangler = readFileSync(join(repoRoot, "services/gateway/wrangler.toml"), "utf8");
    const audience = parseWranglerTestServiceBinding(wrangler, "PROJECTION_AUDIENCE");
    expect(audience?.service).toBe("gateway-test");
  });
});
