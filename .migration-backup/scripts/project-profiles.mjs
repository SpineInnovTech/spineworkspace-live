#!/usr/bin/env node
/**
 * project-profiles.mjs — semantic profile generator/validator.
 *
 * Profiles declare `required_capabilities` (semantic ids, `domain.*` wildcards
 * allowed). This script derives the eligible MCP surface from
 * capability-registry.json × mcp-global.json lifecycle — the projection is
 * GENERATED, never hand-maintained.
 *
 *   profile → required_capabilities → capability registry
 *          → eligible candidates (lifecycle) → session projection
 *
 * Modes:
 *   node scripts/project-profiles.mjs            # write `derived` blocks
 *   node scripts/project-profiles.mjs --check    # verify only (CI gate)
 *
 * Guarantees enforced:
 *   - every required capability resolves (literal id or non-empty wildcard)
 *   - mcp_pool candidates filtered to lifecycle-eligible states
 *   - deprecated/revoked/disabled bindings excluded, listed for audit
 *   - no credentials ever appear in output
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const CHECK = process.argv.includes("--check");

const ELIGIBLE_DEFAULT = ["available", "authenticated", "configured"];
const SECRET_PATTERN = /(sk-[a-zA-Z0-9]{8,}|api[_-]?key["'\s:=]+[a-zA-Z0-9]{16,}|postgres(ql)?:\/\/[^\s"']+:[^\s"']+@|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[baprs]-[a-zA-Z0-9-]+)/i;

export function computeDerived(profile, capabilityRegistry, mcpGlobal) {
  const capabilities = capabilityRegistry.semantic_capabilities ?? [];
  const byId = new Map(capabilities.map((c) => [c.id, c]));
  const servers = mcpGlobal.servers ?? [];
  const serverById = new Map(servers.map((s) => [s.id, s]));
  const eligibleStates = new Set(
    profile.lifecycle_policy?.eligible_states ?? ELIGIBLE_DEFAULT,
  );

  const failures = [];
  const expanded = new Set();

  for (const req of profile.required_capabilities ?? []) {
    if (req.endsWith(".*")) {
      const domain = req.slice(0, -2);
      const matches = capabilities.filter((c) => c.domain === domain);
      if (matches.length === 0) {
        failures.push(`${profile.profile}: wildcard "${req}" matches no capabilities`);
      }
      for (const m of matches) expanded.add(m.id);
    } else if (byId.has(req)) {
      expanded.add(req);
    } else {
      failures.push(`${profile.profile}: required capability "${req}" not in registry`);
    }
  }

  // union of mcp_pool candidates across expanded capabilities
  const eligible = new Set();
  const ineligible = new Map();
  for (const capId of expanded) {
    for (const route of byId.get(capId)?.candidate_routes ?? []) {
      if (route.route_kind !== "mcp_pool") continue;
      const server = serverById.get(route.integration_id);
      if (!server) {
        failures.push(`${capId}: route references unknown integration "${route.integration_id}"`);
        continue;
      }
      if (eligibleStates.has(server.state)) eligible.add(server.id);
      else ineligible.set(server.id, server.state);
    }
  }

  return {
    derived: {
      generated_by: "scripts/project-profiles.mjs — regenerate; do not hand-edit",
      capability_registry_version: capabilityRegistry.version,
      expanded_capabilities: [...expanded].sort(),
      lifecycle_eligible_states: [...eligibleStates].sort(),
      mcp_surface: {
        eligible: [...eligible].sort(),
        ineligible: [...ineligible.entries()]
          .map(([integration_id, state]) => ({ integration_id, state }))
          .sort((a, b) => a.integration_id.localeCompare(b.integration_id)),
      },
      credential_policy:
        "Candidate references only. Credential values resolve server-side inside the trust boundary at governed execution time — never stored in profiles.",
    },
    failures,
  };
}

function main() {
  const capabilityRegistry = read("config/capabilities/capability-registry.json");
  const mcpGlobal = read("config/capabilities/mcp-global.json");
  const profilesDir = path.join(root, "config/profiles");
  const failures = [];

  for (const file of fs.readdirSync(profilesDir).filter((f) => f.endsWith(".json"))) {
    const rel = `config/profiles/${file}`;
    const profile = read(rel);
    if (!Array.isArray(profile.required_capabilities) || profile.required_capabilities.length === 0) {
      continue; // engineering.json is server-pinned by design; semantic profiles carry required_capabilities
    }

    const { derived, failures: f } = computeDerived(profile, capabilityRegistry, mcpGlobal);
    failures.push(...f.map((m) => `${file}: ${m}`));

    if (SECRET_PATTERN.test(JSON.stringify(profile))) {
      failures.push(`${file}: literal secret detected`);
    }

    if (CHECK) {
      if (JSON.stringify(profile.derived ?? null) !== JSON.stringify(derived)) {
        failures.push(`${file}: derived block stale — run node scripts/project-profiles.mjs`);
      }
    } else {
      profile.derived = derived;
      fs.writeFileSync(
        path.join(profilesDir, file),
        JSON.stringify(profile, null, 2) + "\n",
      );
      console.log(
        `${file}: ${derived.expanded_capabilities.length} capabilities → ${derived.mcp_surface.eligible.length} eligible / ${derived.mcp_surface.ineligible.length} ineligible integrations`,
      );
    }
  }

  if (failures.length) {
    console.error(`project-profiles: ${failures.length} violation(s)`);
    for (const f of failures) console.error(`  ✗ ${f}`);
    process.exit(1);
  }
  console.log(`project-profiles: ${CHECK ? "OK — all derived projections current" : "projections written"}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
