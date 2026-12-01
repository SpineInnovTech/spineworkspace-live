#!/usr/bin/env node
/**
 * Public npm packages (config/packages/public-packages.json).
 *
 *   node scripts/release/public-packages.mjs check      build, pack and inspect every package, then install the packed
 *                                                       tarballs into an empty project and import every entry point
 *   node scripts/release/public-packages.mjs publish    the same checks, then pnpm publish each version not yet on npm
 *
 * Publishing uses pnpm publish, so `workspace:` ranges become real versions and `publishConfig` (dist entry points)
 * replaces the source entry points used inside this repository. A published version is never overwritten.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const REGISTRY_FILE = join(ROOT, "config/packages/public-packages.json");
const UNPUBLISHABLE_RANGE = /^(workspace|link|file|portal):/;
const FORBIDDEN_FILE = [
  [/(^|\/)\.env(\.|$)/, "environment file"],
  [/\.(pem|key|p12|pfx)$/, "key material"],
  [/(^|\/)\.npmrc$/, "npm credentials file"],
  [/\.tsbuildinfo$/, "TypeScript build cache"],
  [/\.(test|spec)\.[cm]?[jt]sx?$/, "test file"],
];

export function loadRegistry(file = REGISTRY_FILE) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** Every file path an `exports` map points at, with the condition that leads to it. */
export function exportTargets(exports, prefix = "") {
  if (typeof exports === "string") return [{ subpath: prefix || ".", target: exports }];
  if (!exports || typeof exports !== "object") return [];
  return Object.entries(exports).flatMap(([key, value]) =>
    key.startsWith(".") ? exportTargets(value, key) : exportTargets(value, prefix)
  );
}

function targetExists(target, files) {
  const path = target.replace(/^\.\//, "");
  if (!path.includes("*")) return files.has(path);
  const [head, tail] = path.split("*");
  return [...files].some((file) => file.startsWith(head) && file.endsWith(tail));
}

export function publishNameFor(entry) {
  return entry.npmName ?? entry.name;
}

/**
 * Check one packed manifest and its file list. `manifest` is the package.json inside the tarball (after pnpm has
 * applied publishConfig and rewritten workspace ranges); `files` are the tarball's paths without the `package/` prefix.
 */
export function inspectPackedPackage(entry, manifest, files, { registry, publicNames }) {
  const problems = [];
  const fileSet = new Set(files);
  const expectedName = publishNameFor(entry);
  const activeScope = registry.npmScope ?? registry.scope;
  if (manifest.name !== expectedName)
    problems.push(`packed name ${manifest.name} is not ${expectedName}`);
  if (manifest.private) problems.push("package is private");
  if (manifest.license !== registry.license)
    problems.push(`license is ${manifest.license ?? "missing"}, expected ${registry.license}`);
  if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(manifest.version ?? ""))
    problems.push(`version ${manifest.version} is not semver`);
  if (
    (expectedName.startsWith(`${registry.scope}/`) || expectedName.startsWith(`${activeScope}/`)) &&
    manifest.publishConfig?.access !== "public"
  )
    problems.push("scoped package without publishConfig.access public would publish as restricted");
  if (!manifest.repository?.url) problems.push("no repository");

  for (const field of ["dependencies", "peerDependencies", "optionalDependencies"]) {
    for (const [name, range] of Object.entries(manifest[field] ?? {})) {
      if (UNPUBLISHABLE_RANGE.test(String(range)))
        problems.push(`${field}.${name} keeps the unpublishable range ${range}`);
      if (name.startsWith(`${registry.scope}/`) && !publicNames.has(name))
        problems.push(`${field}.${name} is an internal package that is not published`);
    }
  }

  for (const field of ["main", "module", "types"]) {
    if (manifest[field] && !targetExists(manifest[field], fileSet))
      problems.push(`${field} ${manifest[field]} is not in the tarball`);
  }
  for (const { subpath, target } of exportTargets(manifest.exports)) {
    if (!targetExists(target, fileSet))
      problems.push(`exports ${subpath} -> ${target} is not in the tarball`);
  }
  for (const subpath of entry.smoke ?? []) {
    const declared =
      subpath === "." ? (manifest.exports?.["."] ?? manifest.main) : manifest.exports?.[subpath];
    if (!declared) problems.push(`smoke entry ${subpath} is not exported`);
  }

  for (const file of files) {
    for (const [pattern, label] of FORBIDDEN_FILE)
      if (pattern.test(file)) problems.push(`ships ${label}: ${file}`);
    if (/(^|\/)src\//.test(file) && manifest.files?.includes("dist"))
      problems.push(`ships source next to dist: ${file}`);
  }
  if (!fileSet.has("README.md")) problems.push("no README.md");
  if (!files.some((file) => /^LICEN[CS]E(\.(md|txt))?$/i.test(file)))
    problems.push("no LICENSE file");
  return problems;
}

/**
 * Packages kept out of public npm (`private` in the registry) must say so in their own manifest, so that a stray
 * `npm publish` is refused by npm itself, and must not also be listed for publication.
 */
export function inspectPrivatePackages(registry, readManifest) {
  const problems = [];
  const publicNames = new Set(registry.packages.map((p) => p.name));
  for (const entry of registry.private ?? []) {
    if (publicNames.has(entry.name))
      problems.push(`${entry.name} is listed both for publication and as private`);
    const manifest = readManifest(entry.path);
    if (manifest.name !== entry.name)
      problems.push(`${entry.path}/package.json is ${manifest.name}, not ${entry.name}`);
    if (manifest.private !== true)
      problems.push(
        `${entry.name} is private in the registry but its package.json lacks "private": true`
      );
  }
  return problems;
}

/** The MCP Registry requires server.json name == package.json mcpName, and the npm package and version to match. */
/**
 * Every package under packages/ that the registry does not list for publication must carry "private": true, so that
 * only the public list can ever reach npm. `manifests` is [{ path, manifest }], one per package.json directly under packages/.
 */
export function inspectUnlistedPackages(registry, manifests) {
  const listed = new Set(registry.packages.map((entry) => entry.name));
  return manifests
    .filter(({ manifest }) => !listed.has(manifest.name) && manifest.private !== true)
    .map(
      ({ path, manifest }) =>
        `${manifest.name} (${path}) is not on the public list but its package.json lacks "private": true`
    );
}

function workspacePackageManifests() {
  const dir = join(ROOT, "packages");
  return readdirSync(dir)
    .filter((name) => existsSync(join(dir, name, "package.json")))
    .map((name) => ({
      path: `packages/${name}`,
      manifest: JSON.parse(readFileSync(join(dir, name, "package.json"), "utf8")),
    }));
}

export function inspectServerJson(manifest, server) {
  const problems = [];
  if (manifest.mcpName !== server.name)
    problems.push(`mcpName ${manifest.mcpName} does not match server.json name ${server.name}`);
  if (server.version !== manifest.version)
    problems.push(
      `server.json version ${server.version} is not the package version ${manifest.version}`
    );
  const npm = (server.packages ?? []).find((p) => p.registryType === "npm");
  if (npm && (npm.identifier !== manifest.name || npm.version !== manifest.version))
    problems.push(
      `server.json npm package ${npm.identifier}@${npm.version} is not ${manifest.name}@${manifest.version}`
    );
  for (const remote of server.remotes ?? [])
    if (!/^https:\/\//.test(remote.url)) problems.push(`remote ${remote.url} is not https`);
  return problems;
}

function run(cmd, args, options = {}) {
  return execFileSync(cmd, args, {
    cwd: ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    ...options,
  });
}

async function publishedVersions(name, registry) {
  const response = await fetch(`${registry.registry}${name.replace("/", "%2f")}`);
  if (response.status === 404) return new Set();
  if (!response.ok) throw new Error(`npm registry returned ${response.status} for ${name}`);
  return new Set(Object.keys((await response.json()).versions ?? {}));
}

function pack(entry, destination) {
  run("pnpm", ["--dir", entry.path, "run", "build"]);
  const before = new Set(readdirSync(destination));
  run("pnpm", ["pack", "--pack-destination", destination], { cwd: join(ROOT, entry.path) });
  const tarball = readdirSync(destination).find(
    (file) => file.endsWith(".tgz") && !before.has(file)
  );
  if (!tarball) throw new Error(`pnpm pack produced no tarball for ${entry.name}`);
  let path = join(destination, tarball);
  const targetName = publishNameFor(entry);
  if (targetName !== entry.name) {
    const stage = mkdtempSync(join(destination, "repack-"));
    try {
      run("tar", ["-xzf", path, "-C", stage]);
      const pkgJsonPath = join(stage, "package", "package.json");
      const pkgManifest = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
      pkgManifest.name = targetName;
      writeFileSync(pkgJsonPath, `${JSON.stringify(pkgManifest, null, 2)}\n`);
      const nextFilename = `${targetName.replace(/^@/, "").replace("/", "-")}-${pkgManifest.version}.tgz`;
      const nextPath = join(destination, nextFilename);
      run("tar", ["--no-xattrs", "-czf", nextPath, "-C", stage, "package"], {
        env: { ...process.env, COPYFILE_DISABLE: "1" },
      });
      rmSync(path, { force: true });
      path = nextPath;
    } finally {
      rmSync(stage, { recursive: true, force: true });
    }
  }
  const files = run("tar", ["-tzf", path])
    .split("\n")
    .filter(Boolean)
    .map((file) => file.replace(/^package\//, ""));
  const manifest = JSON.parse(run("tar", ["-xzOf", path, "package/package.json"]));
  return { path, files, manifest };
}

/** Install every packed tarball into an empty project, as an outside application would, and import each entry. */
function smokeInstall(packed, entries) {
  const project = mkdtempSync(join(tmpdir(), "spine-public-packages-"));
  try {
    writeFileSync(
      join(project, "package.json"),
      JSON.stringify({ name: "smoke", private: true, type: "module" })
    );
    const peers = ["react@19", "react-dom@19"];
    const install = spawnSync(
      "npm",
      [
        "install",
        "--no-audit",
        "--no-fund",
        "--loglevel=error",
        ...packed.map((p) => p.path),
        ...peers,
      ],
      { cwd: project, encoding: "utf8" }
    );
    if (install.status !== 0)
      return [
        `npm install of the packed tarballs failed: ${install.stderr.trim().split("\n").slice(-5).join(" | ")}`,
      ];
    const imports = entries.flatMap((entry) => {
      const importName = publishNameFor(entry);
      return (entry.smoke ?? []).map((subpath) =>
        subpath === "." ? importName : `${importName}/${subpath.slice(2)}`
      );
    });
    const script = `for (const id of ${JSON.stringify(imports)}) { try { await import(id); console.log("ok " + id); } catch (e) { console.log("FAIL " + id + " " + e.message.split("\\n")[0]); } }`;
    const result = spawnSync("node", ["--input-type=module", "-e", script], {
      cwd: project,
      encoding: "utf8",
    });
    return result.stdout
      .split("\n")
      .filter((line) => line.startsWith("FAIL"))
      .map((line) => `import ${line.slice(5)}`);
  } finally {
    rmSync(project, { recursive: true, force: true });
  }
}

function git(args) {
  try {
    return run("git", args).trim();
  } catch {
    return null;
  }
}

async function main(argv = process.argv.slice(2)) {
  const mode = argv[0] ?? "check";
  if (!["check", "publish"].includes(mode))
    throw new Error("usage: public-packages.mjs check|publish [--allow-branch]");
  const registry = loadRegistry();
  const publicNames = new Set(registry.packages.map((p) => p.name));
  const destination = mkdtempSync(join(tmpdir(), "spine-packs-"));
  const report = [];
  let failed = false;

  try {
    const privateProblems = inspectPrivatePackages(registry, (path) =>
      JSON.parse(readFileSync(join(ROOT, path, "package.json"), "utf8"))
    );
    for (const entry of registry.private ?? [])
      process.stdout.write(`private ${entry.name}: not published to public npm\n`);
    if (privateProblems.length) {
      failed = true;
      for (const problem of privateProblems) process.stdout.write(`FAIL ${problem}\n`);
    }
    const unlistedProblems = inspectUnlistedPackages(registry, workspacePackageManifests());
    if (unlistedProblems.length) {
      failed = true;
      for (const problem of unlistedProblems) process.stdout.write(`FAIL ${problem}\n`);
    }

    const packed = [];
    for (const entry of registry.packages) {
      const result = pack(entry, destination);
      const problems = inspectPackedPackage(entry, result.manifest, result.files, {
        registry,
        publicNames,
      });
      if (entry.mcpServerJson)
        problems.push(
          ...inspectServerJson(
            result.manifest,
            JSON.parse(readFileSync(join(ROOT, entry.mcpServerJson), "utf8"))
          )
        );
      const published = await publishedVersions(publishNameFor(entry), registry);
      const row = {
        name: publishNameFor(entry),
        version: result.manifest.version,
        files: result.files.length,
        onNpm: published.has(result.manifest.version),
        problems,
      };
      report.push(row);
      packed.push(result);
      if (problems.length) failed = true;
      process.stdout.write(
        `${problems.length ? "FAIL" : "ok  "} ${row.name}@${row.version} (${row.files} files)${row.onNpm ? " already on npm" : ""}${entry.hold ? " (held)" : ""}\n`
      );
      for (const problem of problems) process.stdout.write(`       - ${problem}\n`);
    }

    const smoke = smokeInstall(packed, registry.packages);
    process.stdout.write(
      smoke.length
        ? `FAIL install smoke test\n${smoke.map((s) => `       - ${s}\n`).join("")}`
        : "ok   install smoke test: every entry point imports from the packed tarballs\n"
    );
    if (smoke.length) failed = true;
    if (failed) throw new Error("Public package checks failed; nothing was published");
    if (mode === "check") {
      process.stdout.write(
        "Public package checks passed. Publish with: pnpm release:packages:publish (after npm login)\n"
      );
      return 0;
    }

    if (git(["status", "--porcelain"]) && !argv.includes("--allow-dirty"))
      throw new Error("Refusing to publish from a dirty checkout");
    const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
    if (branch !== "main" && !argv.includes("--allow-branch"))
      throw new Error(`Refusing to publish from ${branch}; publish from main`);
    const whoami = spawnSync("npm", ["whoami", "--registry", registry.registry], {
      encoding: "utf8",
    });
    if (whoami.status !== 0) throw new Error("npm is not logged in: run `npm login` first");
    const scope = (registry.npmScope ?? registry.scope).slice(1);
    const org = await fetch(`${registry.registry}-/org/${scope}/package`);
    if (org.status === 404)
      throw new Error(
        `The npm organization "${scope}" does not exist. Create it (free, public packages) at https://www.npmjs.com/org/create, then re-run`
      );

    for (const [index, entry] of registry.packages.entries()) {
      const targetName = publishNameFor(entry);
      if (entry.hold) {
        process.stdout.write(`held ${targetName}@${report[index].version}: ${entry.hold}\n`);
        continue;
      }
      if (report[index].onNpm) {
        process.stdout.write(`skip ${targetName}@${report[index].version}: already on npm\n`);
        continue;
      }
      process.stdout.write(
        `publish ${targetName}@${report[index].version} as ${whoami.stdout.trim()}\n`
      );
      const result = spawnSync(
        "npm",
        ["publish", packed[index].path, "--access", "public", "--registry", registry.registry],
        { cwd: ROOT, stdio: "inherit" }
      );
      if (result.status !== 0)
        throw new Error(
          `npm publish failed for ${targetName}; the packages before it are published`
        );
    }
    process.stdout.write(
      "Published. Next: list Spine Network in the MCP Registry (docs/operations/public-packages.md).\n"
    );
    return 0;
  } finally {
    rmSync(destination, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      process.stderr.write(`public-packages: ${error.message}\n`);
      process.exit(1);
    }
  );
}
