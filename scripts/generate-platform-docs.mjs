#!/usr/bin/env node
/**
 * Generates `docs/platform/operation-map.md` from the Platform contract registry.
 *
 * The operation map is the internal chain for every published operation:
 *
 *   Consumer → SDK/adapter → verified Gateway handler → authoritative owner
 *            → binding/state writer → event/readback → projection/result
 *
 * It is generated rather than hand-written so it cannot drift from
 * `services/gateway/src/platform-contract.json`. `check-platform-contract.mjs`
 * regenerates it in memory and fails the build if the committed file is stale.
 *
 * Run: node scripts/generate-platform-docs.mjs [--check]
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONTRACT_PATH = join(ROOT, "services/gateway/src/platform-contract.json");
const OUTPUT_PATH = join(ROOT, "docs/platform/operation-map.md");

const contract = JSON.parse(readFileSync(CONTRACT_PATH, "utf8"));

const AUDIENCE_CONSUMER = {
  public: "Any integrator (browser or server)",
  workbench: "A domain workbench acting for a signed-in user",
  host: "An authorized host executor plane",
  "external-assistant": "A third-party AI assistant over OAuth",
  provider: "A connected provider delivering a webhook",
  ops: "An operator or uptime monitor",
};

function cell(value) {
  return String(value ?? "—").replace(/\|/g, "\\|");
}

function sdkCell(operation) {
  return operation.sdk ? `\`${operation.sdk.namespace}.${operation.sdk.method}()\`` : "—";
}

function render() {
  const lines = [];

  lines.push("# Internal operation map");
  lines.push("");
  lines.push(
    "> **Generated** from [`services/gateway/src/platform-contract.json`](../../services/gateway/src/platform-contract.json)"
  );
  lines.push(
    "> by `node scripts/generate-platform-docs.mjs`. Do not edit by hand; edit the registry and regenerate."
  );
  lines.push("");
  lines.push(`Contract version: \`${contract.contractVersion}\` · operations: ${contract.operations.length}`);
  lines.push("");
  lines.push(
    "This is the internal chain for every published operation. It is retained in the repository and is **not** served by discovery: a handler path and a storage substrate are implementation detail, not contract. The public half of the same record (`owner`, `readback`, `projection`, `handlerVerified`) is served by `GET /api/v1/platform/endpoints`."
  );
  lines.push("");
  lines.push("## The chain");
  lines.push("");
  lines.push("```text");
  lines.push("Consumer");
  lines.push("  → SDK / adapter binding");
  lines.push("  → verified Gateway handler");
  lines.push("  → authoritative owner");
  lines.push("  → binding / state writer");
  lines.push("  → event / readback");
  lines.push("  → projection / result");
  lines.push("```");
  lines.push("");

  const byService = new Map();
  for (const operation of contract.operations) {
    if (!byService.has(operation.serviceId)) byService.set(operation.serviceId, []);
    byService.get(operation.serviceId).push(operation);
  }

  for (const service of contract.services) {
    const operations = byService.get(service.id);
    if (!operations?.length) continue;

    lines.push(`## ${service.name} (\`${service.id}\`)`);
    lines.push("");
    lines.push(
      "| Operation | Consumer | SDK / adapter | Verified handler | Owner | Binding / state writer | Event / readback | Projection / result |"
    );
    lines.push("|---|---|---|---|---|---|---|---|");

    for (const operation of operations) {
      lines.push(
        [
          `\`${operation.operationId}\`<br/>${operation.method} \`${operation.path}\``,
          cell(AUDIENCE_CONSUMER[operation.audience] ?? operation.audience),
          cell(sdkCell(operation)),
          `\`${cell(operation.evidence.handler)}\``,
          cell(operation.evidence.owner),
          cell(operation.evidence.stateWriter),
          cell(operation.evidence.readback),
          cell(operation.evidence.projection),
        ]
          .map((value) => ` ${value} `)
          .join("|")
          .replace(/^/, "|")
          .concat("|")
      );
    }
    lines.push("");
  }

  lines.push("## Verification status");
  lines.push("");
  lines.push(
    "Implementation, integration, deployment and runtime are tracked separately. A contract can be implemented and locally verified while its remote publication is still unverified."
  );
  lines.push("");
  lines.push("| Operation | Implementation | Integration | Deployment | Runtime | Evidence |");
  lines.push("|---|---|---|---|---|---|");

  for (const operation of contract.operations) {
    const verification = contract.verification?.[operation.operationId] ?? {};
    lines.push(
      `| \`${operation.operationId}\` | ${verification.implementation ?? "—"} | ${
        verification.integration ?? "—"
      } | ${verification.deployment ?? "—"} | ${verification.runtime ?? "—"} | ${cell(
        verification.evidence
      )} |`
    );
  }
  lines.push("");

  return `${lines.join("\n").trimEnd()}\n`;
}

const rendered = render();

if (process.argv.includes("--check")) {
  const current = existsSync(OUTPUT_PATH) ? readFileSync(OUTPUT_PATH, "utf8") : "";
  if (current !== rendered) {
    console.error(
      "docs/platform/operation-map.md is stale. Run: node scripts/generate-platform-docs.mjs"
    );
    process.exit(1);
  }
  console.log("docs/platform/operation-map.md is up to date.");
} else {
  writeFileSync(OUTPUT_PATH, rendered);
  console.log(`wrote docs/platform/operation-map.md (${contract.operations.length} operations)`);
}
