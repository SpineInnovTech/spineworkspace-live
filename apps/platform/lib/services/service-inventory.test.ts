import { describe, expect, it } from "vitest";

import { buildInventory, parseWrangler, serialise, INVENTORY_PATH } from "../../../../scripts/services/build-service-inventory.mjs";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const committed = readFileSync(path.join(REPO_ROOT, INVENTORY_PATH), "utf8");

describe("service inventory generator", () => {
  it("reads the wrangler keys the Console shows, without inventing runtime state", () => {
    const parsed = parseWrangler(
      [
        'name = "spineworkspace-example"',
        'account_id = "abc"',
        'main = "src/index.ts"',
        'compatibility_date = "2026-01-01"',
        "workers_dev = false",
        "",
        "[[services]]",
        'binding = "POOL"',
        "",
        "[env.dev]",
        "",
        "[[env.prod.services]]",
        'binding = "POOL"',
        "",
      ].join("\n"),
    );
    expect(parsed).toMatchObject({
      name: "spineworkspace-example",
      account_id: "abc",
      main: "src/index.ts",
      workers_dev: false,
      environments: ["dev", "prod"],
      bindings: { total: 2, service: 2 },
    });
  });

  it("covers every service with a wrangler config and records its release status", () => {
    const inventory = buildInventory();
    expect(inventory.schema).toBe("spineworkspace.service-inventory.v1");
    expect(inventory.services.length).toBeGreaterThan(40);
    expect(new Set(inventory.services.map((service) => service.id)).size).toBe(inventory.services.length);
    for (const service of inventory.services) {
      expect(service.source).toBe(`services/${service.id}`);
      expect(service.runtime).toBe("cloudflare-worker");
      expect(service.deploymentAuthority).toBe("bitbucket-pipelines");
      // The generator never claims a live answer.
      expect(service.runtimeVerification).toBe("unverified");
      expect(service.ownershipNote.length).toBeGreaterThan(0);
    }
    expect(inventory.runtimeVerification).toContain("no service-health API");
  });

  it("is deterministic, and the committed file is current", () => {
    expect(serialise(buildInventory())).toBe(serialise(buildInventory()));
    expect(committed).toBe(serialise(buildInventory()));
  });
});
