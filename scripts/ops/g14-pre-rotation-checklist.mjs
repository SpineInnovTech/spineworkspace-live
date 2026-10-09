#!/usr/bin/env node
/**
 * G-14 pre-rotation checklist — key presence only, never prints secret values.
 *
 *   node scripts/ops/g14-pre-rotation-checklist.mjs
 *
 * Exit 0 when all required keys for the selected class are set in the environment.
 */

const CLASS_A = [
  "DESCOPE_HOST_KEY_DEVIN",
  "DESCOPE_HOST_KEY_CLAUDE_CODE",
  "DESCOPE_HOST_KEY_CLAUDE_DESKTOP",
  "DESCOPE_HOST_KEY_CURSOR",
  "DESCOPE_HOST_KEY_WINDSURF",
  "DESCOPE_HOST_KEY_CODEX",
  "DESCOPE_HOST_KEY_OPENCODE",
  "DESCOPE_HOST_KEY_ZED",
  "DESCOPE_MANAGEMENT_KEY",
];

const CLASS_B_OPTIONAL = [
  "OMNIROUTE_API_KEY",
  "DATABASE_URL",
  "NEON_CZ_TEST_DATABASE_URL",
  "PERPLEXITY_API_KEY",
  "SUPERHUMAN_DOCS_API_KEY",
];

function present(name) {
  const v = process.env[name];
  return typeof v === "string" && v.length > 0;
}

const missingA = CLASS_A.filter((k) => !present(k));
const missingB = CLASS_B_OPTIONAL.filter((k) => !present(k));

const report = {
  ran_at: new Date().toISOString(),
  class_a: { required: CLASS_A.length, missing: missingA },
  class_b_review: { tracked: CLASS_B_OPTIONAL.length, unset: missingB },
  founder_gates: [
    "G-13 Actions restored (if required for automation)",
    "Explicit approval for destructive history purge (G14 prep §5–§6)",
    "Descope re-mint uses customClaims.host_adapter per G-16",
  ],
  status: missingA.length === 0 ? "ready_for_class_a_verify" : "blocked_missing_class_a_keys",
};

console.log(JSON.stringify(report, null, 2));
process.exit(missingA.length === 0 ? 0 : 2);
