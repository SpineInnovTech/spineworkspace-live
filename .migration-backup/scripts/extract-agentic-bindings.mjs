#!/usr/bin/env node
/**
 * Regenerate `.cursor/agentic-bindings.json` from projection-registry work manifests.
 * Cloud Agent local mock gateway reads this file for Skills / Agents / Workflows.
 *
 * Usage: node scripts/extract-agentic-bindings.mjs
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WORK_DIR = join(ROOT, "apps/web/lib/projection-registry/work");
const OUT = join(ROOT, ".cursor/agentic-bindings.json");

function extractArrayBlock(source, key) {
  const re = new RegExp(`${key}\\s*:\\s*\\[`, "m");
  const match = re.exec(source);
  if (!match) return [];
  let i = match.index + match[0].length - 1;
  let depth = 0;
  let start = -1;
  for (; i < source.length; i++) {
    const ch = source[i];
    if (ch === "[") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "]") {
      depth--;
      if (depth === 0 && start >= 0) {
        const slice = source.slice(start, i + 1);
        try {
          // Soften TS → JSON-ish: strip trailing commas, bare keys already quoted in manifests.
          const normalized = slice
            .replace(/(\w+)\s*:/g, '"$1":')
            .replace(/'/g, '"')
            .replace(/,\s*([\]}])/g, "$1")
            .replace(/\bundefined\b/g, "null")
            .replace(/\bas\s+[A-Za-z0-9_.<>,\s|&]+/g, "");
          const parsed = JSON.parse(normalized);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return extractDescriptorsLoose(slice);
        }
      }
    }
  }
  return [];
}

function extractDescriptorsLoose(slice) {
  const items = [];
  const idRe = /id\s*:\s*["']([^"']+)["']/g;
  let m;
  while ((m = idRe.exec(slice))) {
    const id = m[1];
    const window = slice.slice(Math.max(0, m.index - 40), m.index + 400);
    const label = /label\s*:\s*["']([^"']+)["']/.exec(window)?.[1] ?? id;
    const description =
      /description\s*:\s*["']([^"']+)["']/.exec(window)?.[1] ?? label;
    const capabilityRef =
      /capabilityRef\s*:\s*["']([^"']+)["']/.exec(window)?.[1] ??
      /bindingRef\s*:\s*["']([^"']+)["']/.exec(window)?.[1] ??
      null;
    const trigger = /trigger\s*:\s*["']([^"']+)["']/.exec(window)?.[1];
    const executable = /executable_binding/.test(window);
    items.push({
      id,
      label,
      description,
      ...(capabilityRef ? { capabilityRef } : {}),
      ...(trigger ? { trigger } : {}),
      execution: executable
        ? { kind: "executable_binding", bindingRef: capabilityRef ?? id }
        : { kind: "descriptor" },
    });
  }
  return items;
}

const out = {};
for (const file of readdirSync(WORK_DIR).filter((f) => f.endsWith(".ts"))) {
  const source = readFileSync(join(WORK_DIR, file), "utf8");
  const idMatch = /id\s*:\s*["']([^"']+)["']/.exec(source);
  if (!idMatch) continue;
  const projectionId = idMatch[1];
  const skills = extractArrayBlock(source, "skills");
  const agents = extractArrayBlock(source, "agents");
  const workflows = extractArrayBlock(source, "workflows");
  out[projectionId] = { skills, agents, workflows };
}

writeFileSync(OUT, `${JSON.stringify(out, null, 2)}\n`);
const withBindings = Object.values(out).filter(
  (entry) => entry.skills.length + entry.agents.length + entry.workflows.length > 0
).length;
console.log(
  `Wrote ${OUT} — ${Object.keys(out).length} projections, ${withBindings} with agentic bindings`
);
