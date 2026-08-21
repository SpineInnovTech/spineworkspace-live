#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE_RE = /\.(?:[cm]?[jt]sx?)$/;
const TEST_RE = /(?:^|\/).+\.(?:test|spec)\.[cm]?[jt]sx?$/;
const GENERATED_DIRS = new Set([
  ".git",
  ".next",
  ".turbo",
  "coverage",
  "dist",
  "node_modules",
  "playwright-report",
  "test-results",
]);
const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
];

const thisFile = fileURLToPath(import.meta.url);
const defaultRepositoryRoot = path.resolve(path.dirname(thisFile), "..");

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

function toPosix(filePath) {
  return filePath.split(path.sep).join("/");
}

function walkFiles(directory) {
  if (!existsSync(directory)) return [];

  const files = [];
  const visit = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      if (GENERATED_DIRS.has(entry.name)) continue;
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) visit(absolute);
      else if (entry.isFile()) files.push(absolute);
    }
  };
  visit(directory);
  return files;
}

function listDirectories(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(directory, entry.name));
}

function isWorkspacePath(relativePath) {
  const segments = toPosix(relativePath).split("/");

  if (segments[0] === "apps" || segments[0] === "services") {
    return segments.length === 2;
  }
  if (segments[0] === "packages") {
    if (segments.length === 2) return !segments[1].includes("-backup-");
    return segments.length === 3 && segments[1] === "connectors";
  }
  if (segments[0] === "tools") {
    return segments.length === 2 || (segments.length === 3 && segments[1] === "scripts");
  }
  return false;
}

function findManifestFiles(repositoryRoot) {
  const manifestFiles = [];
  const visit = (directory) => {
    if (!existsSync(directory)) return;
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      if (GENERATED_DIRS.has(entry.name)) continue;
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) visit(absolute);
      else if (entry.isFile() && entry.name === "package.json") manifestFiles.push(absolute);
    }
  };

  for (const root of ["apps", "packages", "services", "tools"]) {
    visit(path.join(repositoryRoot, root));
  }
  return manifestFiles.sort();
}

function hasComponentEvidence(directory) {
  if (existsSync(path.join(directory, "package.json"))) return true;
  if (existsSync(path.join(directory, "src"))) return true;
  if (existsSync(path.join(directory, "wrangler.toml"))) return true;

  return readdirSync(directory, { withFileTypes: true }).some(
    (entry) => entry.isFile() && SOURCE_RE.test(entry.name)
  );
}

export function discoverComponentDirectories(repositoryRoot) {
  const components = [];

  for (const root of ["apps", "packages", "services", "tools"]) {
    for (const directory of listDirectories(path.join(repositoryRoot, root))) {
      if (hasComponentEvidence(directory)) components.push(directory);
    }
  }

  for (const directory of listDirectories(path.join(repositoryRoot, "packages", "connectors"))) {
    if (existsSync(path.join(directory, "package.json"))) components.push(directory);
  }

  for (const directory of listDirectories(path.join(repositoryRoot, "tools", "scripts"))) {
    if (existsSync(path.join(directory, "package.json"))) components.push(directory);
  }

  return [...new Set(components)].sort();
}

function flattenExportTargets(exportsField) {
  if (typeof exportsField === "string") return [exportsField];
  if (Array.isArray(exportsField)) return exportsField.flatMap(flattenExportTargets);
  if (!exportsField || typeof exportsField !== "object") return [];
  return Object.values(exportsField).flatMap(flattenExportTargets);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function exportTargetExists(componentDirectory, target, files) {
  const absoluteTarget = toPosix(path.resolve(componentDirectory, target));
  if (!target.includes("*")) return existsSync(absoluteTarget);

  const pattern = new RegExp(`^${escapeRegExp(absoluteTarget).replace(/\\\*/g, ".+")}$`);
  return files.some((file) => pattern.test(toPosix(file)));
}

function issue(code, severity, message) {
  return { code, severity, message };
}

export function evaluateManifest({
  relativeDirectory,
  manifest,
  files,
  localPackageNames = new Set(),
}) {
  const issues = [];
  const sourceFiles = files.filter((file) => SOURCE_RE.test(file));
  const testFiles = files.filter((file) => TEST_RE.test(toPosix(file)));
  const scripts = manifest?.scripts ?? {};
  const directorySegments = toPosix(relativeDirectory).split("/").filter(Boolean);
  const kind = ["apps", "packages", "services", "tools"].find((candidate) =>
    directorySegments.includes(candidate)
  );

  if (!manifest) {
    issues.push(issue("missing-manifest", "error", "Workspace component has no package.json."));
    return { issues, sourceFiles, testFiles };
  }

  if (!manifest.name) issues.push(issue("missing-name", "error", "package.json has no name."));
  if (!manifest.version)
    issues.push(issue("missing-version", "error", "package.json has no version."));
  if (typeof manifest.private !== "boolean") {
    issues.push(
      issue("missing-private-decision", "error", "Set private explicitly to true or false.")
    );
  }
  if (!manifest.description) {
    issues.push(
      issue("missing-description", "warning", "Package ownership is unclear without a description.")
    );
  }

  if (sourceFiles.length > 0 && !scripts.typecheck && !scripts.build) {
    issues.push(
      issue(
        "missing-static-check",
        "error",
        "Source exists but neither typecheck nor build is defined."
      )
    );
  } else if (sourceFiles.length > 0 && !scripts.typecheck) {
    issues.push(
      issue(
        "missing-typecheck",
        "warning",
        "Add a dedicated typecheck command for focused validation."
      )
    );
  }

  if (testFiles.length > 0 && !scripts.test) {
    issues.push(
      issue(
        "missing-test-script",
        "error",
        `${testFiles.length} test file(s) exist without a test script.`
      )
    );
  }
  if (scripts.test && /(\|\|\s*true|exit\s+0|--passWithNoTests)/.test(scripts.test)) {
    issues.push(
      issue(
        "non-enforcing-test",
        "error",
        "The test script masks failures or exits successfully without running tests."
      )
    );
  }

  if (sourceFiles.length > 0 && !files.some((file) => path.basename(file).startsWith("tsconfig"))) {
    issues.push(
      issue("missing-tsconfig", "error", "TypeScript source exists without a component tsconfig.")
    );
  }

  if (kind === "packages" && manifest.private === false) {
    if (!manifest.exports)
      issues.push(issue("public-missing-exports", "error", "Public package has no exports map."));
    if (!manifest.files)
      issues.push(issue("public-missing-files", "error", "Public package has no files allowlist."));
    if (!manifest.types)
      issues.push(
        issue("public-missing-types", "error", "Public TypeScript package has no types entry.")
      );
    if (manifest.publishConfig?.access !== "public") {
      issues.push(
        issue(
          "public-missing-publish-config",
          "error",
          "Public scoped package must declare publishConfig.access=public."
        )
      );
    }
    if (!manifest.engines?.node)
      issues.push(
        issue("public-missing-engines", "warning", "Declare the supported Node.js range.")
      );
  }

  if ((kind === "apps" || kind === "services") && manifest.private !== true) {
    issues.push(
      issue(
        "runtime-must-be-private",
        "error",
        "Apps and deployed services must not be publishable packages."
      )
    );
  }

  for (const field of DEPENDENCY_FIELDS) {
    for (const [dependency, range] of Object.entries(manifest[field] ?? {})) {
      if (localPackageNames.has(dependency) && !String(range).startsWith("workspace:")) {
        issues.push(
          issue(
            "local-dependency-without-workspace-protocol",
            "error",
            `${field}.${dependency} must use the workspace: protocol.`
          )
        );
      }
    }
  }

  for (const target of flattenExportTargets(manifest.exports)) {
    if (!target.startsWith("./") || target.startsWith("./dist/")) continue;
    if (!exportTargetExists(relativeDirectory, target, files)) {
      issues.push(
        issue("missing-export-target", "error", `Export target does not exist: ${target}`)
      );
    }
  }

  return { issues, sourceFiles, testFiles };
}

function findCodeImporters(repositoryRoot, packageName, ownDirectory) {
  if (!packageName) return [];

  try {
    const packageSpecifierPattern = `["']${escapeRegExp(packageName)}(?:/[^"']*)?["']`;
    const output = execFileSync(
      "rg",
      [
        "-l",
        "--regexp",
        packageSpecifierPattern,
        "apps",
        "packages",
        "services",
        "tools",
        "scripts",
        "-g",
        "*.ts",
        "-g",
        "*.tsx",
        "-g",
        "*.js",
        "-g",
        "*.mjs",
        "-g",
        "*.cjs",
        "-g",
        "!**/node_modules/**",
        "-g",
        "!**/dist/**",
      ],
      { cwd: repositoryRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    );
    return output
      .trim()
      .split("\n")
      .filter(Boolean)
      .filter((file) => !toPosix(file).startsWith(`${toPosix(ownDirectory)}/`));
  } catch {
    return [];
  }
}

function classify(component) {
  if (component.relativeDirectory.includes("-backup-")) return "DELETE";
  if (component.issues.some((item) => item.code === "orphan-manifest")) return "MERGE";
  if (component.issues.some((item) => item.severity === "error")) return "ADAPT";
  if (component.declaredDependents > 0 || component.codeImporters.length > 0) return "KEEP";
  if (component.kind === "services" || component.kind === "apps") return "KEEP";
  return "ADAPT";
}

export function auditRepository(repositoryRoot = defaultRepositoryRoot) {
  const manifestFiles = findManifestFiles(repositoryRoot);
  const manifests = manifestFiles.map((file) => ({
    file,
    relativeDirectory: toPosix(path.relative(repositoryRoot, path.dirname(file))),
    manifest: readJson(file),
  }));
  const localPackageNames = new Set(manifests.map(({ manifest }) => manifest.name).filter(Boolean));
  const dependentCounts = new Map([...localPackageNames].map((name) => [name, 0]));

  for (const { manifest } of manifests) {
    for (const field of DEPENDENCY_FIELDS) {
      for (const dependency of Object.keys(manifest[field] ?? {})) {
        if (dependentCounts.has(dependency)) {
          dependentCounts.set(dependency, dependentCounts.get(dependency) + 1);
        }
      }
    }
  }

  const components = discoverComponentDirectories(repositoryRoot).map((absoluteDirectory) => {
    const relativeDirectory = toPosix(path.relative(repositoryRoot, absoluteDirectory));
    const manifestPath = path.join(absoluteDirectory, "package.json");
    const manifest = existsSync(manifestPath) ? readJson(manifestPath) : null;
    const files = walkFiles(absoluteDirectory);
    const evaluation = evaluateManifest({
      relativeDirectory: absoluteDirectory,
      manifest,
      files,
      localPackageNames,
    });
    const issues = [...evaluation.issues];
    const packageName = manifest?.name ?? null;
    const workspace = isWorkspacePath(relativeDirectory);

    if (manifest && !workspace && !relativeDirectory.includes("-backup-")) {
      issues.push(
        issue(
          "orphan-manifest",
          "error",
          "Manifest is outside the configured pnpm workspace patterns."
        )
      );
    }
    if (relativeDirectory.includes("-backup-")) {
      issues.push(
        issue(
          "backup-under-packages",
          "warning",
          "Backup copy is excluded from the workspace and must not be treated as source."
        )
      );
    }

    const component = {
      relativeDirectory,
      kind: relativeDirectory.split("/")[0],
      workspace,
      packageName,
      private: manifest?.private ?? null,
      version: manifest?.version ?? null,
      sourceFiles: evaluation.sourceFiles.length,
      testFiles: evaluation.testFiles.length,
      declaredDependents: packageName ? (dependentCounts.get(packageName) ?? 0) : 0,
      codeImporters: packageName
        ? findCodeImporters(repositoryRoot, packageName, relativeDirectory)
        : [],
      issues,
    };
    component.disposition = classify(component);
    return component;
  });

  for (const { relativeDirectory, manifest } of manifests) {
    if (components.some((component) => component.relativeDirectory === relativeDirectory)) continue;
    components.push({
      relativeDirectory,
      kind: relativeDirectory.split("/")[0],
      workspace: isWorkspacePath(relativeDirectory),
      packageName: manifest.name ?? null,
      private: manifest.private ?? null,
      version: manifest.version ?? null,
      sourceFiles: 0,
      testFiles: 0,
      declaredDependents: manifest.name ? (dependentCounts.get(manifest.name) ?? 0) : 0,
      codeImporters: [],
      issues: [
        issue(
          "orphan-manifest",
          "error",
          "Manifest is outside the configured pnpm workspace patterns."
        ),
      ],
      disposition: "MERGE",
    });
  }

  components.sort((left, right) => left.relativeDirectory.localeCompare(right.relativeDirectory));
  const errors = components.flatMap((component) =>
    component.issues.filter((item) => item.severity === "error")
  ).length;
  const warnings = components.flatMap((component) =>
    component.issues.filter((item) => item.severity === "warning")
  ).length;

  return {
    generatedAt: new Date().toISOString(),
    repositoryRoot,
    summary: {
      components: components.length,
      workspaceComponents: components.filter((component) => component.workspace).length,
      packages: components.filter((component) => component.kind === "packages").length,
      services: components.filter((component) => component.kind === "services").length,
      apps: components.filter((component) => component.kind === "apps").length,
      errors,
      warnings,
    },
    components,
  };
}

function renderMarkdown(audit) {
  const lines = [
    "# Workspace Standards Audit",
    "",
    `Generated: ${audit.generatedAt}`,
    "",
    `Components: ${audit.summary.components} | Workspace: ${audit.summary.workspaceComponents} | Errors: ${audit.summary.errors} | Warnings: ${audit.summary.warnings}`,
    "",
    "| Component | Package | Source | Tests | Dependents | Code importers | Disposition | Errors | Warnings |",
    "|---|---|---:|---:|---:|---:|---|---:|---:|",
  ];

  for (const component of audit.components) {
    const errors = component.issues.filter((item) => item.severity === "error").length;
    const warnings = component.issues.filter((item) => item.severity === "warning").length;
    lines.push(
      `| \`${component.relativeDirectory}\` | ${component.packageName ? `\`${component.packageName}\`` : "-"} | ${component.sourceFiles} | ${component.testFiles} | ${component.declaredDependents} | ${component.codeImporters.length} | ${component.disposition} | ${errors} | ${warnings} |`
    );
  }

  const findings = audit.components.filter((component) => component.issues.length > 0);
  lines.push("", "## Findings", "");
  for (const component of findings) {
    lines.push(`### ${component.relativeDirectory}`, "");
    for (const item of component.issues) {
      lines.push(`- **${item.severity.toUpperCase()} ${item.code}:** ${item.message}`);
    }
    lines.push("");
  }
  return `${lines.join("\n")}\n`;
}

function runCli() {
  const args = new Set(process.argv.slice(2));
  const audit = auditRepository(defaultRepositoryRoot);
  if (args.has("--json")) console.log(JSON.stringify(audit, null, 2));
  else console.log(renderMarkdown(audit));

  if (args.has("--strict") && audit.summary.errors > 0) process.exitCode = 1;
}

if (path.resolve(process.argv[1] ?? "") === thisFile) runCli();
