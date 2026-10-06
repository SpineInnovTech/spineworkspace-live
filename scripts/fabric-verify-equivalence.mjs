#!/usr/bin/env node
/**
 * F2 gate (planned): diff Fabric output vs legacy Wrangler / client-env / capability index.
 * Proof: docs/canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md (first milestone).
 */
import { existsSync } from "node:fs";
import { join } from "node:path";

const effective = join(process.cwd(), ".fabric", "effective-config", "effective-config.json");

if (!existsSync(effective)) {
  console.error("fabric:verify-equivalence — missing .fabric/effective-config (run pnpm fabric:compile first)");
  process.exit(1);
}

console.warn(
  "fabric:verify-equivalence — stub: equivalence checks not implemented (F2). Compile artifact exists."
);
process.exit(0);
