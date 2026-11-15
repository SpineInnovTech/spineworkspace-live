#!/usr/bin/env node
// One-shot codemod: replace hardcoded "https://gateway.spineworkspace.com"
// fallbacks with defaultGatewayOrigin() so local never silently falls back to
// production. Handles the `|| "https://gateway.spineworkspace.com"` tail
// pattern; leaves template literals and non-fallback uses for manual review.
import { readFileSync, writeFileSync } from "node:fs";

const FILES = process.argv.slice(2);
const FALLBACK = /\|\|\s*\n?\s*"https:\/\/gateway\.spineworkspace\.com"/g;

let changed = 0;
for (const file of FILES) {
  const text = readFileSync(file, "utf8");
  if (!FALLBACK.test(text)) {
    console.log(`skip (no fallback tail): ${file}`);
    continue;
  }
  FALLBACK.lastIndex = 0;
  let next = text.replace(FALLBACK, "|| defaultGatewayOrigin()");
  if (!next.includes('from "@/lib/gateway/default-origin"') && !next.includes("from \"./default-origin\"")) {
    const importLine = 'import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";\n';
    const lastImport = next.lastIndexOf("\nimport ");
    if (lastImport === -1) {
      next = importLine + next;
    } else {
      const eol = next.indexOf("\n", lastImport + 1);
      next = next.slice(0, eol + 1) + importLine + next.slice(eol + 1);
    }
  }
  writeFileSync(file, next);
  changed++;
  console.log(`updated: ${file}`);
}
console.log(`changed ${changed}/${FILES.length}`);
