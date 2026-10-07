#!/usr/bin/env node
/**
 * URL-P2-A: dependency/reference graph for classified infrastructure/config YAML.
 * Authority: config/infrastructure-config-inventory.json (no second inventory).
 */

import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { buildInfrastructureConfigReferenceGraph } from "./lib/infrastructure-config-reference-graph-lib.mjs";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const DEFAULT_OUT = path.join(
  repositoryRoot,
  "docs/evidence/2026-10-07/infrastructure-config-reference-graph.json",
);

async function main() {
  const outArg = process.argv.find((a) => a.startsWith("--out="));
  const outPath = outArg ? outArg.slice("--out=".length) : DEFAULT_OUT;

  const graph = await buildInfrastructureConfigReferenceGraph(repositoryRoot);
  const json = `${JSON.stringify(graph, null, 2)}\n`;

  if (process.argv.includes("--stdout")) {
    process.stdout.write(json);
    return;
  }

  await writeFile(outPath, json, "utf8");
  console.log(`infrastructure-config-reference-graph — wrote ${path.relative(repositoryRoot, outPath)}`);
  for (const entry of graph.entries) {
    console.log(
      `  ${entry.path}: ${entry.direct_references?.length ?? 0} direct reference(s), disposition=${entry.disposition}`,
    );
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
