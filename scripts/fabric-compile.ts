/**
 * Configuration Fabric compile — shadow mode (not runtime authority).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { compileEffectiveConfig } from "@spineworkspace/config-fabric/compile";
import {
  compileGatewayServiceBindings,
  formatWranglerServiceBindingsToml,
  verifyBootstrapCapabilityParity,
  verifyGatewayWebEquivalence,
} from "@spineworkspace/config-fabric";

const OUT_DIR = join(process.cwd(), ".fabric", "effective-config");

function main(): void {
  const spineEnv = process.env.SPINE_ENV ?? process.argv.find((a) => a.startsWith("--env="))?.slice(6) ?? "test";
  process.env.SPINE_ENV = spineEnv;

  const configRoot = process.cwd();
  const bundle = compileEffectiveConfig({ spineEnv, configRoot });
  const equivalence = verifyGatewayWebEquivalence(bundle, configRoot);

  const capabilityManifests = bundle.manifests.filter((m) => m.kind === "Capability");
  const capabilitiesIndex = capabilityManifests.map((m) => ({
    id: m.metadata.id,
    version: m.metadata.version,
    policyRef: (m.spec as { policyRef?: string }).policyRef,
  }));
  const capabilityParity = verifyBootstrapCapabilityParity(capabilityManifests, configRoot);

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(
    join(OUT_DIR, "effective-config.json"),
    JSON.stringify(
      {
        effective: bundle.effective,
        deploymentVars: bundle.deploymentVars,
        layers: bundle.layers,
        bootstrap: bundle.bootstrap,
        lenses: bundle.lenses,
      },
      null,
      2
    )
  );
  writeFileSync(
    join(OUT_DIR, "bundle.json"),
    JSON.stringify(
      {
        effective: bundle.effective,
        deploymentVars: bundle.deploymentVars,
        layers: bundle.layers,
        bootstrap: bundle.bootstrap,
        lenses: bundle.lenses,
        provenance: bundle.provenance,
      },
      null,
      2
    )
  );
  writeFileSync(join(OUT_DIR, "provenance.json"), JSON.stringify(bundle.provenance, null, 2));
  writeFileSync(join(OUT_DIR, "services.json"), JSON.stringify(bundle.effective.services ?? {}, null, 2));
  writeFileSync(join(OUT_DIR, "capabilities.json"), JSON.stringify(capabilitiesIndex, null, 2));
  writeFileSync(
    join(OUT_DIR, "routes.json"),
    JSON.stringify(
      bundle.manifests.filter((m) => m.kind === "Route").map((m) => ({ id: m.metadata.id, spec: m.spec })),
      null,
      2
    )
  );
  writeFileSync(
    join(OUT_DIR, "validation-report.json"),
    JSON.stringify(
      {
        status: equivalence.result === "PASS" ? "compiled" : "compiled-with-equivalence-failures",
        manifestCount: bundle.manifests.length,
        equivalence: equivalence.result,
      },
      null,
      2
    )
  );
  writeFileSync(join(OUT_DIR, "equivalence-report.json"), JSON.stringify(equivalence, null, 2));
  writeFileSync(join(OUT_DIR, "capability-parity-report.json"), JSON.stringify(capabilityParity, null, 2));

  const gatewayBindings = compileGatewayServiceBindings(bundle.effective);
  const wranglerFragment = formatWranglerServiceBindingsToml(gatewayBindings);
  writeFileSync(join(OUT_DIR, "gateway-service-bindings.toml.fragment"), wranglerFragment);
  writeFileSync(
    join(OUT_DIR, "gateway-service-bindings.json"),
    JSON.stringify(gatewayBindings, null, 2),
  );

  // #region agent log
  fetch("http://127.0.0.1:7580/ingest/16c2b8a2-ee1c-4c41-afab-d176f8001235", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "2b7267" },
    body: JSON.stringify({
      sessionId: "2b7267",
      location: "scripts/fabric-compile.ts:bindings",
      message: "compiled gateway service bindings",
      data: {
        spineEnv,
        projectionAuthority: gatewayBindings.find((b) => b.binding === "PROJECTION_AUTHORITY"),
        equivalence: equivalence.result,
      },
      timestamp: Date.now(),
      hypothesisId: "compile-yaml-wrangler-drift",
    }),
  }).catch(() => {});
  // #endregion

  console.log(
    `fabric:compile ok env=${spineEnv} effectiveConfigSha=${bundle.provenance.effectiveConfigSha.slice(0, 12)}… env=${bundle.provenance.envConfigSha.slice(0, 8)}… discovery=${bundle.provenance.hostDiscoverySha.slice(0, 8)}… equivalence=${equivalence.result} capabilityParity=${capabilityParity.result} → ${OUT_DIR}`
  );

  // Compile succeeds; equivalence is enforced by fabric:verify-equivalence
  if (equivalence.result !== "PASS") {
    console.error("fabric:compile warning: gateway/web equivalence not PASS (run fabric:verify-equivalence)");
  }
}

main();
