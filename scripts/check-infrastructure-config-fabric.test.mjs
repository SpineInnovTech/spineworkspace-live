import assert from "node:assert/strict";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import { checkInfrastructureConfigFabric } from "./check-infrastructure-config-fabric.mjs";

const MINIMAL_MANIFEST = {
  version: 1,
  entries: [
    {
      path: "infrastructure/config/mcp/tools-registry.yaml",
      kind: "test",
      owner: "test",
      runtime_consumer: "none",
      existing_ssot: "test",
      contains_urls: true,
      contains_secrets: false,
      contains_capabilities: true,
      disposition: "DEDUPLICATE",
      target_path: "config/capabilities/mcp-global.json",
      target_fabric_kind: "capabilities",
      url_governance: "baseline",
      max_spineworkspace_url_literals: 1,
      reason: "test fixture",
    },
  ],
};

test("passes when YAML within baseline and fully classified", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "infra-config-"));
  await mkdir(path.join(root, "config"), { recursive: true });
  await mkdir(path.join(root, "infrastructure/config/mcp"), { recursive: true });
  await writeFile(path.join(root, "config/infrastructure-config-inventory.json"), JSON.stringify(MINIMAL_MANIFEST), "utf8");
  await writeFile(
    path.join(root, "infrastructure/config/mcp/tools-registry.yaml"),
    "mcp_endpoint: https://mcp.spineworkspace.com\n",
    "utf8",
  );

  const violations = await checkInfrastructureConfigFabric(root);
  assert.deepEqual(violations, []);
});

test("fails when spineworkspace URL count exceeds baseline", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "infra-config-"));
  await mkdir(path.join(root, "config"), { recursive: true });
  await mkdir(path.join(root, "infrastructure/config/mcp"), { recursive: true });
  await writeFile(path.join(root, "config/infrastructure-config-inventory.json"), JSON.stringify(MINIMAL_MANIFEST), "utf8");
  await writeFile(
    path.join(root, "infrastructure/config/mcp/tools-registry.yaml"),
    "a: https://mcp.spineworkspace.com\nb: https://auth.spineworkspace.com\n",
    "utf8",
  );

  const violations = await checkInfrastructureConfigFabric(root);
  assert.ok(violations.some((v) => v.includes("exceed baseline")));
});

test("fails on unclassified yaml", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "infra-config-"));
  await mkdir(path.join(root, "config"), { recursive: true });
  await mkdir(path.join(root, "infrastructure/config/mcp"), { recursive: true });
  await writeFile(path.join(root, "config/infrastructure-config-inventory.json"), JSON.stringify(MINIMAL_MANIFEST), "utf8");
  await writeFile(path.join(root, "infrastructure/config/mcp/tools-registry.yaml"), "tools: {}\n", "utf8");
  await writeFile(path.join(root, "infrastructure/config/extra.yaml"), "x: 1\n", "utf8");

  const violations = await checkInfrastructureConfigFabric(root);
  assert.ok(violations.some((v) => v.includes("unclassified")));
});

test("fails when MIGRATE lacks target_path", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "infra-config-"));
  await mkdir(path.join(root, "config"), { recursive: true });
  await mkdir(path.join(root, "infrastructure/config/mcp"), { recursive: true });
  const manifest = {
    version: 1,
    entries: [{ ...MINIMAL_MANIFEST.entries[0], disposition: "MIGRATE", target_path: "", target_fabric_kind: "" }],
  };
  await writeFile(path.join(root, "config/infrastructure-config-inventory.json"), JSON.stringify(manifest), "utf8");
  await writeFile(path.join(root, "infrastructure/config/mcp/tools-registry.yaml"), "tools: {}\n", "utf8");

  const violations = await checkInfrastructureConfigFabric(root);
  assert.ok(violations.some((v) => v.includes("MIGRATE requires target_path")));
});
