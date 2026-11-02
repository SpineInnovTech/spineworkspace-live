import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { auditComponentValue } from "./audit-component-value.mjs";

test("preserves components and distinguishes static build links from runtime proof", () => {
  const root = mkdtempSync(join(tmpdir(), "spine-value-"));
  try {
    for (const path of ["config/governance","config/deployments","apps/web","services/gateway","packages/contracts"])
      mkdirSync(join(root, path), { recursive: true });
    writeFileSync(join(root, "config/governance/component-value-inventory.json"),
      JSON.stringify({ groups: { apps: ["web"], services: ["gateway"], packages: ["contracts"] } }));
    writeFileSync(join(root, "config/deployments/cloudflare-workers-builds.json"),
      JSON.stringify({ bindings: [{ service: "gateway", worker: "gateway-test", environment: "test", branch: "dev" }] }));
    writeFileSync(join(root, "apps/web/package.json"),
      JSON.stringify({ name:"@spineworkspace/web", dependencies: { "@spineworkspace/contracts": "workspace:*" } }));
    writeFileSync(join(root, "packages/contracts/package.json"),
      JSON.stringify({ name:"@spineworkspace/contracts" }));
    const result = auditComponentValue(root);
    assert.equal(result.totals.present, 3);
    assert.equal(result.totals.drift, 0);
    assert.deepEqual(result.components.find(x=>x.id==="packages/contracts").inbound, ["apps/web"]);
    assert.equal(result.components.find(x=>x.id==="services/gateway").bindings[0].worker, "gateway-test");
    assert.ok(result.components.every(x => !x.runtimeVerified));
  } finally { rmSync(root, {recursive:true, force:true}); }
});

test("missing and newly created components are flagged; none are deleted", () => {
  const root = mkdtempSync(join(tmpdir(), "spine-value-"));
  try {
    mkdirSync(join(root, "config/governance"), {recursive:true});
    mkdirSync(join(root, "services/new-service"), {recursive:true});
    writeFileSync(join(root, "config/governance/component-value-inventory.json"),
      JSON.stringify({ groups: { apps: [], services: ["old-service"], packages: [] } }));
    const result = auditComponentValue(root);
    assert.equal(result.totals.drift, 2);
    assert.equal(result.totals.present, 0);
  } finally { rmSync(root, {recursive:true, force:true}); }
});

test("catalog and backlog mentions do not hide components requiring wiring review", () => {
  const root = mkdtempSync(join(tmpdir(), "spine-value-docs-"));
  try {
    for (const path of ["config/governance", "docs/canon", "docs/engineering", "services/catalog-only"])
      mkdirSync(join(root, path), { recursive: true });
    writeFileSync(join(root, "config/governance/component-value-inventory.json"),
      JSON.stringify({ groups: { apps: [], services: ["catalog-only"], packages: [] } }));
    writeFileSync(join(root, "docs/canon/SERVICE_AND_CAPABILITY_CATALOG.md"), "services/catalog-only\n");
    writeFileSync(join(root, "docs/engineering/CODEBASE_WIRING_BACKLOG.md"), "services/catalog-only\n");

    let result = auditComponentValue(root);
    let component = result.components[0];
    assert.equal(component.catalogReference, true);
    assert.equal(component.backlogReference, true);
    assert.equal(component.status, "NO_STATIC_REFERENCE_REVIEW_REQUIRED");
    assert.equal(result.totals.candidatesForWiringReview, 1);

    mkdirSync(join(root, "services/catalog-only/src"));
    writeFileSync(join(root, "services/catalog-only/src/index.ts"), "export {};\n");
    result = auditComponentValue(root);
    component = result.components[0];
    assert.equal(component.status, "STATIC_REFERENCE_FOUND_NOT_RUNTIME_PROOF");
    assert.equal(component.runtimeVerified, false);
    assert.equal(component.businessOutcomeVerified, false);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("repository inventory includes the deferred private gateway without claiming Cloudflare deployment", () => {
  const result = auditComponentValue(fileURLToPath(new URL("../", import.meta.url)));
  assert.deepEqual(result.drift, []);
  const gateway = result.components.find(component => component.id === "apps/vercel-gateway");
  assert.ok(gateway);
  assert.equal(gateway.packageName, "@spineworkspace/vercel-gateway");
  assert.ok(gateway.entry.includes("src/index.ts"));
  assert.deepEqual(gateway.bindings, []);
  assert.equal(gateway.runtimeVerified, false);
  assert.equal(gateway.businessOutcomeVerified, false);
});
