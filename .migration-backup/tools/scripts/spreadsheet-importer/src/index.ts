#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  parseRoleIndex,
  parseViewRegistry,
  parseRoleEntityCoverage,
  parseCanonicalLayers,
  parseFrontendBackendChain,
  parseUIPrimitives,
} from "./parser.js";
import { GENERATED_PATHS } from "./paths.js";
import { format, resolveConfig } from "prettier";
import { generateRolesArtifact } from "./artifacts/roles.js";
import { generateNavigationArtifact } from "./artifacts/navigation.js";
import { generateWorkbenchSchemaArtifact } from "./artifacts/workbenchSchema.js";
import { generateRoleEntityCoverageArtifact } from "./artifacts/roleEntityCoverage.js";
import { readFileSync } from "node:fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readSpreadsheetVersion(): string {
  const versionFile = path.resolve(__dirname, "../../../../data/SPREADSHEET_VERSIONS.json");
  try {
    const raw = JSON.parse(readFileSync(versionFile, "utf-8")) as {
      workbench: { version: string };
    };
    return raw.workbench.version;
  } catch {
    return "v2.0";
  }
}

function ensureDir(filePath: string) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function writeIfChanged(filePath: string, content: string) {
  ensureDir(filePath);
  const previous = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : "";
  if (previous !== content + "") {
    fs.writeFileSync(filePath, content);
    return true;
  }
  return false;
}

// Emitted artifacts are committed in repo-prettier shape; format before
// write/compare so the generator output and the checked tree stay byte-equal.
async function formatArtifact(filePath: string, content: string): Promise<string> {
  const options = await resolveConfig(filePath);
  return format(content, { ...options, filepath: filePath });
}

async function generateArtifacts() {
  const version = readSpreadsheetVersion();

  const roleIndex = parseRoleIndex();
  const views = parseViewRegistry();
  const roleEntities = parseRoleEntityCoverage();
  const canonicalLayers = parseCanonicalLayers();
  const frontendBackendChain = parseFrontendBackendChain();
  const uiPrimitives = parseUIPrimitives();

  const rawFiles: Record<string, string> = {
    [GENERATED_PATHS.workbenchConfig.roles]: generateRolesArtifact(roleIndex, views, version),
    [GENERATED_PATHS.workbenchConfig.navigation]: generateNavigationArtifact(views, version),
    [GENERATED_PATHS.spineSchema]: generateWorkbenchSchemaArtifact(
      roleIndex,
      views,
      roleEntities,
      canonicalLayers,
      frontendBackendChain,
      uiPrimitives,
      version
    ),
    [GENERATED_PATHS.spineEntities]: generateRoleEntityCoverageArtifact(roleEntities, version),
  };

  const files: Record<string, string> = {};
  for (const [filePath, content] of Object.entries(rawFiles)) {
    files[filePath] = await formatArtifact(filePath, content);
  }

  return {
    version,
    files,
    counts: {
      roles: roleIndex.length,
      views: views.length,
      roleEntities: roleEntities.length,
    },
  };
}

async function main() {
  const args = process.argv.slice(2);
  const checkOnly = args.includes("--check");

  const { version, files, counts } = await generateArtifacts();

  let allMatch = true;
  const changedFiles: string[] = [];

  for (const [filePath, content] of Object.entries(files)) {
    if (checkOnly) {
      const previous = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf-8") : "";
      if (previous !== content) {
        allMatch = false;
        changedFiles.push(path.relative(process.cwd(), filePath));
      }
      continue;
    }
    if (writeIfChanged(filePath, content)) {
      changedFiles.push(path.relative(process.cwd(), filePath));
    }
  }

  if (checkOnly) {
    if (allMatch) {
      console.log(`Generated files are up-to-date (source ${version}).`);
      process.exit(0);
    }
    console.error(
      `Generated files are stale (source ${version}). Run: pnpm run generate:spreadsheets`
    );
    for (const f of changedFiles) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  if (changedFiles.length > 0) {
    console.log(`Regenerated ${changedFiles.length} file(s) from ${version}:`);
    for (const f of changedFiles) {
      console.log(`  - ${f}`);
    }
  } else {
    console.log(`Generated files already up-to-date (${version}).`);
  }

  console.log(
    `Counts: ${counts.roles} roles, ${counts.views} views, ${counts.roleEntities} role-entity rows.`
  );
}

void main();
