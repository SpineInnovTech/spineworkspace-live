import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const SKIP = /(?:^|\/)(?:docs\/codex-sessions|packages\/[^/]*-backup-|apps\/web-backup-|apps\/web\.old|apps\/web-frontend-reference)\//;

export function packageForFile(file, root = ROOT) {
  const absolute = resolve(root, file);
  const rel = relative(root, absolute);
  if (!rel || rel.startsWith("..") || SKIP.test(rel)) return null;
  let dir = dirname(absolute);
  while (dir.startsWith(root) && dir !== root) {
    const manifestPath = join(dir, "package.json");
    if (existsSync(manifestPath)) {
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
      if (typeof manifest.name === "string" && manifest.name.length > 0) {
        return { name: manifest.name, dir, manifest, rel: relative(root, dir) };
      }
    }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

export function planChecks(files, root = ROOT) {
  const groups = new Map();
  for (const file of files) {
    const ext = file.slice(file.lastIndexOf("."));
    if (!SOURCE.has(ext)) continue;
    const pkg = packageForFile(file, root);
    if (!pkg) continue;
    const group = groups.get(pkg.dir) ?? { ...pkg, files: [] };
    group.files.push(relative(pkg.dir, resolve(root, file)));
    groups.set(pkg.dir, group);
  }
  return [...groups.values()];
}

function hasEslint(group) {
  const deps = { ...group.manifest.dependencies, ...group.manifest.devDependencies };
  return Boolean(deps.eslint || group.manifest.scripts?.lint);
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", env: process.env });
  return result.status === 0;
}

export function commandsFor(group) {
  const commands = [];
  if (hasEslint(group)) {
    commands.push(["pnpm", ["exec", "eslint", ...group.files]]);
  }
  if (group.manifest.scripts?.typecheck && existsSync(join(group.dir, "tsconfig.json"))) {
    commands.push([
      "pnpm",
      [
        "exec",
        "tsc",
        "--noEmit",
        "--pretty",
        "false",
        "--incremental",
        "--tsBuildInfoFile",
        "node_modules/.cache/precommit.tsbuildinfo",
      ],
    ]);
  }
  return commands;
}

function main() {
  const files = process.argv.slice(2).filter((file) => file && file !== "--");
  const groups = planChecks(files);
  let ok = true;
  for (const group of groups) {
    for (const [command, args] of commandsFor(group)) {
      process.stderr.write(`pre-commit ${group.name}: ${[command, ...args].join(" ")}\n`);
      if (!run(command, args, group.dir)) ok = false;
    }
  }
  process.exit(ok ? 0 : 1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
