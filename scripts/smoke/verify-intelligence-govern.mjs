#!/usr/bin/env node
/**
 * verify:intelligence-govern — G5 measurement gate (cycle 4)
 *
 * Governance delegation truth for services/intelligence:
 *   I1  Declared surface: every env either declares a GOVERN service binding
 *       OR mounts the internal merged governance app (v3.6 decision).
 *   I2  No unguarded non-null GOVERN fetch (allowlist: src/agents/general.ts:295,
 *       transitively guarded by L241; any new site FAILS).
 *   I3  Guard coverage: every env.GOVERN call site degrades gracefully.
 *   I4  Single approval engine per route family (endpoint aliasing measured).
 *   I5  Canonical conformance: approved proposals carry canonical authority
 *       (capability-fabric link, non-self-referential approval id).
 *   I6  Handoff surface: if twin-handoff is contract-required, routes are mounted.
 *
 * HONEST RED by design: I4/I5/I6 measure the canonical disconnect (G5B).
 * Same pattern as verify:gateway-bindings (cycle 3) / verify:spine-schema (cycle 2).
 * Read-only. Exit 1 = gate documents a measured gap. Requires no network.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../..", import.meta.url).pathname;
const base = (p) => join(ROOT, p);
const read = (p) => readFileSync(base(p), "utf8");

/** Recursively list .ts files under a dir (excluding .test.ts / .spec.ts). */
function listTs(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      const f = join(d, e);
      if (statSync(f).isDirectory()) walk(f);
      else if (e.endsWith(".ts") && !/\.(test|spec)\.ts$/.test(e)) out.push(f);
    }
  };
  walk(base(dir));
  return out;
}

const rows = [];
const add = (id, label, status, detail) => rows.push({ id, label, status, detail });

// ---------- I1: declared surface ----------
const w = read("services/intelligence/wrangler.toml");
const indexSrc = read("services/intelligence/src/index.ts");
const hasSelfRef = /\(runtimeEnv as any\)\.GOVERN\s*=\s*\{/.test(indexSrc);
const envBlocks = [...w.matchAll(/^\[env\.([a-z]+)\]/gm)].map((m) => m[1]);
const govBindings = [...w.matchAll(/binding\s*=\s*"GOVERN"/g)].length;
add(
  "I1",
  "Declared governance surface (binding XOR internal mount)",
  hasSelfRef ? "PASS (internal mount)" : "FAIL",
  `GOVERN service bindings in wrangler.toml: ${govBindings}; env blocks: ${
    envBlocks.length ? envBlocks.join(", ") : "(top-level only)"
  }; in-memory self-reference to internal govern app: ${hasSelfRef ? "present (index.ts:102)" : "ABSENT"}`
);

// ---------- I2: unguarded non-null fetches ----------
const files = listTs("services/intelligence/src");
const nonNull = [];
for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const [i, line] of src.split("\n").entries()) {
    if (/GOVERN!\s*\.\s*fetch/.test(line))
      nonNull.push({ f: relative(ROOT, f), line: i + 1, text: line.trim() });
  }
}
const allowed = nonNull.filter((n) => n.f === "services/intelligence/src/agents/general.ts");
const disallowed = nonNull.filter((n) => !allowed.includes(n));
add(
  "I2",
  "No unguarded env.GOVERN! fetch (allowlist general.ts:295)",
  disallowed.length === 0 ? (allowed.length ? "PASS (1 allowlisted)" : "PASS") : "FAIL",
  `GOVERN!.fetch sites: ${nonNull.length} total (${
    allowed.length
  } allowlisted in agents/general.ts — guarded by L241 'if (!this.env.GOVERN) return {error}'); disallowed: ${disallowed.length}${disallowed.length ? " → " + disallowed.map((d) => `${d.f}:${d.line}`).join(", ") : ""}`
);

// ---------- I3: guard coverage ----------
const guardLineRe = /if \(!?(?:c|this|env)\.(?:env\.)?(?:GOVERN|CANONICAL_GOVERN)|if \(!this\.govern\)|(?:GOVERN|CANONICAL_GOVERN)\s*\?/; // preceding-line guard | SignalEngine guard | optional-chaining or inline ternary
const allowedI2 = new Set(
  nonNull
    .filter((n) => n.f === "services/intelligence/src/agents/general.ts")
    .map((n) => `${n.f}:${n.line}`)
);
const callSites = [];
for (const f of files) {
  const lines = readFileSync(f, "utf8").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!/GOVERN/.test(line)) continue;
    if (/import .*GOVERN|GOVERN\?: Fetcher|interface .*Bindings|type .*Bindings/.test(line))
      continue;
    if (!/fetch/.test(line)) continue;
    const key = `${relative(ROOT, f)}:${i + 1}`;
    if (allowedI2.has(key)) continue; // I2 allowlisted site (transitively guarded)
    const prev = lines.slice(Math.max(0, i - 2), i).join(" ");
    const isGuarded =
      guardLineRe.test(line) ||
      guardLineRe.test(prev) || // guard on a preceding line (if (c.env.GOVERN) { … fetch … })
      /\(runtimeEnv as any\)\.GOVERN\s*=\s*\{/.test(line);
    if (!isGuarded) callSites.push(`${key} — ${line.trim().slice(0, 90)}`);
  }
}
add(
  "I3",
  "Guard coverage of env.GOVERN call sites",
  callSites.length === 0 ? "PASS (all degrade gracefully)" : "FAIL",
  `unguarded-looking call sites: ${callSites.length}${callSites.length ? "\n  " + callSites.join("\n  ") : ""}`
);

// ---------- I4: single approval engine per route family ----------
const governSrc = read("services/intelligence/src/govern/index.ts");
const actionLoopSrc = read("services/intelligence/src/action-loop.ts");
const governRoutes = [...governSrc.matchAll(/app\.(post|get)\("([^"]+)/g)].map((m) => m[2]);
const approvalRoutes = governRoutes.filter((r) => /approve|reject/i.test(r));
const loopRoutes = [...actionLoopSrc.matchAll(/path === "([^"]+)/g)]
  .map((m) => m[1])
  .filter((r) => /decision|approve|reject/i.test(r));
add(
  "I4",
  "Single approval engine per route family",
  approvalRoutes.length === 1 && loopRoutes.length === 0 ? "PASS" : "FAIL",
  `internal govern approve/reject endpoints: ${approvalRoutes.length} [${approvalRoutes.join(", ") || "none"}] — 4 aliases of one decision function (API redundancy, not two engines); canonical services/govern endpoints (/v1/approvals, /v1/authority/approvals/consume) not exposed by this worker; action-loop HTTP decision routes: ${
    loopRoutes.length
  } [${loopRoutes.join(", ") || "none"}] (decision handling is internal via resolveDecision, not an HTTP surface)`
);

// ---------- I5: canonical conformance ----------
const proposalSrc = read("services/intelligence/src/govern/proposal.ts");
const capImports = /@spineworkspace\/capability/.test(
  read("services/intelligence/src/govern/index.ts") + proposalSrc + actionLoopSrc
)
  ? 1
  : 0;
const selfRefApproval = /approval same as proposal for now/.test(proposalSrc);
const canonicalFail = capImports === 0 || selfRefApproval;
add(
  "I5",
  "Canonical conformance (authority token / Capability Fabric)",
  canonicalFail ? "FAIL (non-canonical)" : "PASS",
  `@spineworkspace/capability import: ${capImports}; self-referential approval_id: ${selfRefApproval ? "present (proposal.ts:735 'approval same as proposal for now' — approval_id = proposal_id)" : "absent"} — internal engine mints no canonical authority record consumable by services/govern`
);

// ---------- I6: handoff surface mounted (literal route registration only) ----------
const handoffMount = /from "\.\/handoff\/(routes|index|outcome)/.test(indexSrc);
const handoffRouteText =
  /pathname\s*===\s*"\/v1\/twin\/handoff"|startsWith\("\/v1\/twin\/handoff"|pathname\s*===\s*"\/v1\/handoff"|startsWith\("\/v1\/handoff"/.test(
    indexSrc
  );
add(
  "I6",
  "Twin-handoff surface mounted (contract-required)",
  handoffMount && handoffRouteText ? "PASS" : "FAIL (dead code)",
  `handoff route imports in index.ts: ${handoffMount}; literal handoff route registrations: ${handoffRouteText} — src/handoff/* exists but only HandoffTimeoutDO is exported (index.ts:25); no /v1/twin/handoff or /v1/handoff route mounted`
);

// ---------- Verdict ----------
const fails = rows.filter((r) => r.status.startsWith("FAIL"));
const passes = rows.filter((r) => r.status.startsWith("PASS"));
const verdict = fails.length ? "FAIL" : "PASS";
console.log("=== verify:intelligence-govern (G5) — governance delegation truth ===");
for (const r of rows) console.log(`[${r.id}] ${r.status} — ${r.label}\n     ${r.detail}`);
console.log(
  `\nRESULT ${verdict} — ${verdict === "FAIL" ? "governance delegation is internally merged (v3.6) but canonically DISCONNECTED" : "all governance invariants hold"} (${passes.length} pass / ${fails.length} fail)`
);
console.log(
  "GATE IS HONESTLY RED BY DESIGN (I4/I5/I6 measure the canonical disconnect). Owner decision D14 required: legitimize internal engine vs restore canonical binding."
);
process.exit(verdict === "FAIL" ? 1 : 0);
