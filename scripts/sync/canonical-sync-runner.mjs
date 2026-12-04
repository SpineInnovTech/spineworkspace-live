#!/usr/bin/env node
/**
 * Authorized Canonical Repository Sync Runner
 *
 * Implements one-way synchronization from:
 *   iworg/spineworkspace-live on Bitbucket (main)
 * to:
 *   - NirmalPrinceJ/archive-to-app-bridge-85 (Lovable platform UI)
 *   - NirmalPrinceJ/account-success (Account Success & TAM)
 *
 * CircleCI and GitHub Actions are not required.
 *
 * Commands:
 *   node scripts/sync/canonical-sync-runner.mjs plan --source <dir> [--base <sha>] [--head <sha>] [--changed-files a,b]
 *   node scripts/sync/canonical-sync-runner.mjs sync --source <dir> --consumer <name> --target-dir <dir> [--head <sha>] [--base <sha>] [--force] [--dry-run] [--validate] [--commit] [--push] [--open-pr]
 *   node scripts/sync/canonical-sync-runner.mjs check --target-dir <dir> [--source <dir>]
 */

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_MANIFEST_PATH = resolve(__dirname, "../../contracts/sync/canonical-sync-manifest.v1.json");

const FORBIDDEN_CONTENT_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /postgresql:\/\/[^/\s]+:[^@\s]+@/i,
  /CLOUDFLARE_API_TOKEN\s*=\s*["']?[A-Za-z0-9_-]{20,}/,
  /GITHUB_APP_PRIVATE_KEY\s*=\s*["']?/,
];

const sha256 = (value) => createHash("sha256").update(value).digest("hex");

function loadManifest(manifestPath = DEFAULT_MANIFEST_PATH) {
  return JSON.parse(readFileSync(manifestPath, "utf8"));
}

function arg(name) {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

function hasFlag(name) {
  return process.argv.includes(name);
}

function git(cwd, args) {
  return execFileSync("git", ["-C", cwd, ...args], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

function tryGitShow(cwd, refPath) {
  try {
    return execFileSync("git", ["-C", cwd, "show", refPath], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

export function detectChangedPaths(sourceDir, { base, head = "HEAD", changedFilesCsv } = {}) {
  if (changedFilesCsv) {
    return changedFilesCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const baseRef = base || tryResolveParentCommit(sourceDir, head);
  if (!baseRef) return [];
  const raw = git(sourceDir, ["diff", "--name-only", `${baseRef}..${head}`]);
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function tryResolveParentCommit(sourceDir, head) {
  try {
    return git(sourceDir, ["rev-parse", `${head}^`]).trim();
  } catch {
    return null;
  }
}

function resolveHeadCommit(sourceDir, headRef = "HEAD", explicitCommit) {
  if (explicitCommit) return explicitCommit.trim();
  try {
    return git(sourceDir, ["rev-parse", headRef]).trim();
  } catch {
    if (headRef !== "HEAD") return headRef.trim();
    const dotGit = join(sourceDir, ".git");
    let gitDir = dotGit;
    if (existsSync(dotGit) && statSync(dotGit).isFile()) {
      const ptr = readFileSync(dotGit, "utf8").match(/^gitdir:\s*(.+)$/m);
      if (ptr?.[1]) gitDir = resolve(sourceDir, ptr[1].trim());
    }
    const headRaw = readFileSync(join(gitDir, "HEAD"), "utf8").trim();
    if (!headRaw.startsWith("ref: ")) return headRaw;
    const targetRef = headRaw.slice(5).trim();
    const candidateGitDirs = [gitDir];
    const commonDirFile = join(gitDir, "commondir");
    if (existsSync(commonDirFile)) {
      candidateGitDirs.push(resolve(gitDir, readFileSync(commonDirFile, "utf8").trim()));
    }
    for (const dir of candidateGitDirs) {
      const refPath = join(dir, targetRef);
      if (existsSync(refPath)) return readFileSync(refPath, "utf8").trim();
      const packed = join(dir, "packed-refs");
      if (existsSync(packed)) {
        for (const line of readFileSync(packed, "utf8").split("\n")) {
          if (line && !line.startsWith("#") && !line.startsWith("^")) {
            const [sha, refName] = line.trim().split(/\s+/);
            if (refName === targetRef && sha) return sha;
          }
        }
      }
    }
    return "0".repeat(40);
  }
}

function readCanonicalInput(sourceDir, commit, relPath, allowWorkspaceFallback = true) {
  const fromGit = tryGitShow(sourceDir, `${commit}:${relPath}`);
  if (fromGit !== null) return fromGit;
  if (!allowWorkspaceFallback) return null;
  const full = join(sourceDir, relPath);
  return existsSync(full) ? readFileSync(full, "utf8") : null;
}

export function planSynchronization(sourceDir, options = {}) {
  const manifest = loadManifest(options.manifestPath);
  const headRef = options.head || "HEAD";
  const sourceCommit = resolveHeadCommit(sourceDir, headRef, options.headCommit);
  const changedPaths = detectChangedPaths(sourceDir, { ...options, head: sourceCommit });

  const docsOnly =
    changedPaths.length > 0 &&
    changedPaths.every((p) =>
      manifest.docsOnlyPrefixes.some((prefix) => p === prefix || p.startsWith(prefix))
    );

  const affectedPackages = new Set();
  const targetConsumers = new Set();

  if (!docsOnly) {
    for (const pkg of manifest.packages) {
      const matched = changedPaths.some((p) =>
        pkg.watchPaths.some((prefix) => p === prefix || p.startsWith(prefix))
      );
      if (matched) {
        affectedPackages.add(pkg.id);
        for (const consumer of pkg.consumers) targetConsumers.add(consumer);
      }
    }
  }

  const requiresCompatibilityReview = changedPaths.some((p) =>
    manifest.breakingChangeReviewPaths.some((prefix) => p === prefix || p.startsWith(prefix))
  );

  return {
    sourceRepository: manifest.source.repository,
    branch: manifest.source.branch,
    sourceCommit,
    changedPaths,
    docsOnly,
    affectedPackages: Array.from(affectedPackages).sort(),
    targetConsumers: Array.from(targetConsumers).sort(),
    requiresCompatibilityReview,
  };
}

function assertSafeContent(label, content) {
  for (const pattern of FORBIDDEN_CONTENT_PATTERNS) {
    if (pattern.test(content)) {
      throw new Error(`Security block: forbidden secret-like pattern in ${label}`);
    }
  }
}

function hashDirectoryFiles(dir) {
  const hash = createHash("sha256");
  const files = [];
  function walk(current) {
    for (const entry of readdirSync(current).sort()) {
      if (entry === "node_modules" || entry === ".git" || entry === "dist") continue;
      const full = join(current, entry);
      const st = statSync(full);
      if (st.isDirectory()) walk(full);
      else files.push(full);
    }
  }
  if (!existsSync(dir)) return sha256("empty");
  walk(dir);
  for (const file of files.sort()) {
    const rel = file.slice(dir.length + 1);
    const data = readFileSync(file);
    hash.update(rel);
    hash.update("\0");
    hash.update(data);
  }
  return hash.digest("hex");
}

function operationsModule(contract, commit, sourceRepo) {
  const readable = (op) =>
    op.method === "GET" &&
    (op.audience === "workbench" || op.audience === "public") &&
    !op.path.includes("{") &&
    op.response?.success?.schema;
  const operations = contract.operations.map((op) => ({
    id: op.operationId,
    method: op.method,
    path: op.path,
    audience: op.audience,
    stability: op.stability,
    parameterlessRead: Boolean(readable(op)),
    successSchema: readable(op)
      ? String(op.response.success.schema).replace(/^#\/(?:components\/)?schemas\//, "")
      : null,
  }));
  return `/* GENERATED by canonical-sync-runner from ${sourceRepo}@${commit}:services/gateway/src/platform-contract.json. Do not edit by hand. */
export interface PlatformOperation {
  readonly id: string;
  readonly method: string;
  readonly path: string;
  readonly audience: string;
  readonly stability: string;
  readonly parameterlessRead: boolean;
  readonly successSchema: string | null;
}

export const platformContractVersion = ${JSON.stringify(contract.contractVersion)};

export const platformOperations: readonly PlatformOperation[] = ${JSON.stringify(operations, null, 2)};
`;
}

function schemasModule(contract, commit, sourceRepo) {
  const schemaName = (ref) => String(ref).replace(/^#\/(?:components\/)?schemas\//, "");
  const readable = (op) =>
    op.method === "GET" &&
    (op.audience === "workbench" || op.audience === "public") &&
    !op.path.includes("{") &&
    op.response?.success?.schema;
  const roots = contract.operations.filter(readable).map((op) => schemaName(op.response.success.schema));
  const seen = new Map();
  const queue = [...roots];
  while (queue.length) {
    const name = queue.pop();
    if (!name || seen.has(name)) continue;
    const schema = contract.schemas?.[name];
    if (!schema) {
      if (name === "OpenApiDocument") continue;
      throw new Error(`Missing contract schema ${name}`);
    }
    seen.set(name, schema);
    JSON.stringify(schema, (key, value) => {
      if (key === "$ref") queue.push(schemaName(value));
      return value;
    });
  }
  const sorted = Object.fromEntries([...seen.entries()].sort(([a], [b]) => a.localeCompare(b)));
  return `/* GENERATED by canonical-sync-runner from ${sourceRepo}@${commit}:services/gateway/src/platform-contract.json. Do not edit by hand. */
export type JsonSchema = Record<string, unknown>;

export const platformSchemas: Readonly<Record<string, JsonSchema>> = ${JSON.stringify(sorted, null, 2)};
`;
}

function blockCss(css, selector) {
  const start = css.search(new RegExp(`^${selector.replace(/\./g, "\\.")}\\s*\\{`, "m"));
  if (start === -1) throw new Error(`tokens.css has no ${selector} block`);
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === "{") depth += 1;
    if (css[i] === "}") depth -= 1;
    if (depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`tokens.css ${selector} block is not closed`);
}

function tokensModule(css, commit, sourceRepo) {
  const light = blockCss(css, ":root").replace(/^\s*color-scheme:[^;]*;\s*$/m, "");
  const dark = blockCss(css, ".dark").replace(/^\s*color-scheme:[^;]*;\s*$/m, "");
  return `/* GENERATED by canonical-sync-runner from ${sourceRepo}@${commit}:packages/design-system/src/foundation/tokens.css. Do not edit by hand. */
.spine-platform {${light}}

.dark .spine-platform {${dark}}
`;
}

async function navigationModule(navSource, commit, sourceRepo) {
  const scratch = resolve(tmpdir(), `canonical-sync-nav-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  mkdirSync(scratch, { recursive: true });
  try {
    const file = join(scratch, "navigation-catalog.ts");
    writeFileSync(file, navSource);
    const catalog = await import(pathToFileURL(file).href);
    const groups = catalog.CUSTOMER_NAV_GROUPS;
    if (!Array.isArray(groups) || groups.length === 0) {
      throw new Error("CUSTOMER_NAV_GROUPS missing in apps/platform/lib/navigation-catalog.ts");
    }
    const data = groups.map((g) => ({
      id: g.id,
      label: g.label,
      destinations: g.destinations.map((d) => ({
        id: d.id,
        label: d.label,
        description: d.description ?? "",
        roles: d.roles,
        binding: d.binding,
        ...(d.contractName ? { contractName: d.contractName } : {}),
      })),
    }));
    return `/* GENERATED by canonical-sync-runner from ${sourceRepo}@${commit}:apps/platform/lib/navigation-catalog.ts. Do not edit by hand. */
export const canonicalNavigation = ${JSON.stringify(data, null, 2)} as const;
`;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

export async function generateConsumerArtifacts(sourceDir, consumerName, options = {}) {
  const manifest = loadManifest(options.manifestPath);
  const consumer = manifest.consumers[consumerName];
  if (!consumer) throw new Error(`Unknown consumer "${consumerName}"`);

  const headRef = options.head || "HEAD";
  const commit = resolveHeadCommit(sourceDir, headRef, options.headCommit);
  const allowFallback = options.allowWorkspaceFallback !== false;

  const contractRaw = readCanonicalInput(sourceDir, commit, "services/gateway/src/platform-contract.json", allowFallback);
  const profileRaw = readCanonicalInput(sourceDir, commit, "contracts/frontend-pairing/pairing-profile.v1.json", allowFallback);
  const tokensRaw = readCanonicalInput(sourceDir, commit, "packages/design-system/src/foundation/tokens.css", allowFallback);
  const navRaw = readCanonicalInput(sourceDir, commit, "apps/platform/lib/navigation-catalog.ts", allowFallback);

  if (!contractRaw || !profileRaw || !tokensRaw) {
    throw new Error(`Missing required canonical contract inputs in ${sourceDir}@${commit}`);
  }

  assertSafeContent("platform-contract.json", contractRaw);
  assertSafeContent("pairing-profile.v1.json", profileRaw);
  assertSafeContent("tokens.css", tokensRaw);

  const contract = JSON.parse(contractRaw);
  const profile = JSON.parse(profileRaw);
  const profileSha256 = sha256(profileRaw);
  const contractVersion = profile.platformContract?.contractVersion ?? contract.contractVersion;

  const targetDir = options.targetDir ? resolve(options.targetDir) : null;
  const consumerDeclPath = targetDir ? join(targetDir, "spine-sync.consumer.json") : null;
  const consumerDecl =
    options.consumerDecl ??
    (consumerDeclPath && existsSync(consumerDeclPath)
      ? JSON.parse(readFileSync(consumerDeclPath, "utf8"))
      : null);

  const existingContractLockPath = targetDir
    ? join(targetDir, consumerDecl?.contractLockPath || consumer.lockFile || "spine-contract.lock.json")
    : null;
  const existingContractLock =
    existingContractLockPath && existsSync(existingContractLockPath)
      ? JSON.parse(readFileSync(existingContractLockPath, "utf8"))
      : null;

  const hashCanonicalTarget = (relPath, fallbackName) => {
    const full = join(sourceDir, relPath);
    if (existsSync(full) && statSync(full).isDirectory()) {
      return hashDirectoryFiles(full);
    }
    const content = readCanonicalInput(sourceDir, commit, relPath, allowFallback);
    return sha256(content || `${fallbackName}:${commit}`);
  };

  const allPackageHashes = {
    "gateway-sdk": sha256(
      readCanonicalInput(sourceDir, commit, "packages/gateway-sdk/package.json", allowFallback) ||
        hashDirectoryFiles(join(sourceDir, "packages/gateway-sdk"))
    ),
    "api-contracts": sha256(contractRaw + profileRaw),
    contracts: sha256(contractRaw + profileRaw),
    "one-auth": hashCanonicalTarget("packages/auth", "one-auth"),
    "one-auth-client": hashCanonicalTarget("packages/sdk/src/browser-session.ts", "one-auth-client"),
    "one-access-contracts": hashCanonicalTarget("packages/contracts/src/auth", "one-access-contracts"),
    "design-system": sha256(tokensRaw),
    "mcp-registry-contracts": sha256(
      (readCanonicalInput(sourceDir, commit, "packages/contracts/src/mcp-provisioning.ts", allowFallback) || "") +
        (readCanonicalInput(sourceDir, commit, "packages/contracts/src/mcp-effective-tools.ts", allowFallback) || "")
    ),
    "integration-contracts": hashCanonicalTarget("packages/connector-contracts", "integration-contracts"),
    "projection-contracts": hashCanonicalTarget("packages/projection-contracts", "projection-contracts"),
    "platform-components": sha256(navRaw || hashDirectoryFiles(join(sourceDir, "packages/platform-mfe"))),
    entity360: hashCanonicalTarget("packages/projection-contracts", "entity360"),
    "twin-interfaces": hashCanonicalTarget("packages/contracts/src/twin-domain-context.ts", "twin-interfaces"),
    "governance-interfaces": hashCanonicalTarget("packages/contracts/src/governance-console.ts", "governance-interfaces"),
    workbench: hashDirectoryFiles(join(sourceDir, "packages/workbenches/src/account-success")),
    "workbench-framework": hashCanonicalTarget("packages/workbench-config", "workbench-framework"),
    "account-success": hashDirectoryFiles(join(sourceDir, "packages/workbenches/src/account-success")),
    "account-success-package": hashDirectoryFiles(join(sourceDir, "packages/workbenches/src/account-success")),
    tam: hashDirectoryFiles(join(sourceDir, "packages/workbenches/src/technical-account-success")),
    "tam-package": hashDirectoryFiles(join(sourceDir, "packages/workbenches/src/technical-account-success")),
    canvas: hashCanonicalTarget("packages/ui", "canvas"),
    "canvas-framework": hashCanonicalTarget("packages/ui", "canvas-framework"),
  };

  let syncLockPackages;
  if (consumerDecl) {
    const allowedSet = new Set([
      ...(consumerDecl.allowedPackages ?? []),
      ...(consumerDecl.optionalPackages ?? []),
    ]);
    const forbiddenSet = new Set(consumerDecl.forbiddenPackages ?? []);
    syncLockPackages = Object.fromEntries(
      [...allowedSet]
        .filter((pkgId) => !forbiddenSet.has(pkgId) && allPackageHashes[pkgId])
        .sort()
        .map((pkgId) => [pkgId, allPackageHashes[pkgId]])
    );
  } else {
    syncLockPackages = {
      "gateway-sdk": allPackageHashes["gateway-sdk"],
      contracts: allPackageHashes.contracts,
      "design-system": allPackageHashes["design-system"],
      workbench: allPackageHashes.workbench,
      "mcp-registry-contracts": allPackageHashes["mcp-registry-contracts"],
    };
  }

  const derivedOperations = (contract.operations ?? []).map((op) => `${op.method} ${op.path}`);
  const contractOperations =
    Array.isArray(existingContractLock?.operations) && existingContractLock.operations.length > 0
      ? existingContractLock.operations
      : Array.isArray(existingContractLock?.consumedOperations) && existingContractLock.consumedOperations.length > 0
        ? existingContractLock.consumedOperations
        : derivedOperations;

  const outputs = {};
  const lockPayload = {
    ...(existingContractLock ?? {}),
    profile: existingContractLock?.profile ?? profile.id,
    profileVersion: existingContractLock?.profileVersion ?? profile.version,
    profileSha256,
    catalogueVersion: existingContractLock?.catalogueVersion ?? "spineworkspace-platform-catalog.v1",
    contractVersion,
    source: `${manifest.source.repository}:contracts/frontend-pairing/pairing-profile.v1.json`,
    branch: manifest.source.branch,
    sourceCommit: commit,
    gateway: existingContractLock?.gateway ?? existingContractLock?.gatewayOrigin ?? "https://gateway.spineworkspace.com",
    ...(Array.isArray(existingContractLock?.entry) ? { entry: existingContractLock.entry } : {}),
    operations: contractOperations,
    ...(Array.isArray(existingContractLock?.unavailable) ? { unavailable: existingContractLock.unavailable } : {}),
    ...(existingContractLock?.hostResource ? { hostResource: existingContractLock.hostResource } : {}),
    ...(existingContractLock?.hostAuthentication ? { hostAuthentication: existingContractLock.hostAuthentication } : {}),
    packages: syncLockPackages,
  };

  const syncLockRelPath = consumerDecl?.lockManifestPath || "spine-sync.lock.json";
  const syncLockPayload = {
    version: "spine-sync-lock.v1",
    source: manifest.source.repository,
    branch: manifest.source.branch,
    sourceCommit: commit,
    contractVersion,
    consumer: consumerDecl?.consumer ?? consumer.repository,
    packages: syncLockPackages,
  };

  const contractLockRelPath = consumerDecl?.contractLockPath || consumer.lockFile || "spine-contract.lock.json";
  outputs[contractLockRelPath] = `${JSON.stringify(lockPayload, null, 2)}\n`;
  outputs[syncLockRelPath] = `${JSON.stringify(syncLockPayload, null, 2)}\n`;
  outputs["src/lib/spine-contract/operations.generated.ts"] = operationsModule(
    contract,
    commit,
    manifest.source.repository
  );
  outputs["src/lib/spine-contract/schemas.generated.ts"] = schemasModule(
    contract,
    commit,
    manifest.source.repository
  );
  outputs["src/styles/spine-tokens.generated.css"] = tokensModule(
    tokensRaw,
    commit,
    manifest.source.repository
  );
  if (navRaw) {
    outputs["src/lib/spine-contract/navigation.generated.ts"] = await navigationModule(
      navRaw,
      commit,
      manifest.source.repository
    );
  }

  for (const [relPath, content] of Object.entries(outputs)) {
    assertSafeContent(relPath, content);
  }

  const syncManifestObj = {
    schemaVersion: 1,
    manifestId: manifest.manifestId,
    consumer: consumerName,
    repository: consumer.repository,
    sourceRepository: manifest.source.repository,
    sourceBranch: manifest.source.branch,
    sourceCommit: commit,
    contractVersion: lockPayload.contractVersion,
    packages: syncLockPackages,
    outputs: Object.fromEntries(
      Object.entries(outputs).map(([path, content]) => [path, sha256(content)])
    ),
  };

  outputs[consumer.syncManifestFile] = `${JSON.stringify(syncManifestObj, null, 2)}\n`;

  return { commit, consumer, lockPayload, syncLockPayload, syncManifestObj, outputs };
}

export async function syncToTargetDir(sourceDir, consumerName, targetDir, options = {}) {
  const resolvedTarget = resolve(targetDir);
  const generated = await generateConsumerArtifacts(sourceDir, consumerName, {
    ...options,
    targetDir: resolvedTarget,
  });

  if (!options.dryRun) {
    for (const [relPath, content] of Object.entries(generated.outputs)) {
      if (
        generated.syncManifestObj.outputs[relPath] === undefined &&
        relPath !== generated.consumer.syncManifestFile
      ) {
        continue;
      }
      const dest = join(resolvedTarget, relPath);
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, content);
    }
    const lockDest = join(resolvedTarget, generated.consumer.lockFile);
    mkdirSync(dirname(lockDest), { recursive: true });
    writeFileSync(lockDest, generated.outputs[generated.consumer.lockFile]);

    // Mirror frontend-safe workbench/contract source packages if consumer hosts vendor tree
    if (consumerName === "account-success") {
      const safePackages = [
        "packages/gateway-sdk",
        "packages/connector-contracts",
        "packages/projection-contracts",
        "packages/workbenches",
      ];
      for (const pkgRel of safePackages) {
        const srcPkg = join(sourceDir, pkgRel);
        if (!existsSync(srcPkg)) continue;
        const dstPkg = join(resolvedTarget, "vendor", pkgRel);
        mkdirSync(dirname(dstPkg), { recursive: true });
        cpSync(srcPkg, dstPkg, {
          recursive: true,
          filter: (src) => !src.includes("node_modules") && !src.includes("/dist"),
        });
      }
    }
  }

  return generated;
}

export function checkTargetDir(targetDir, options = {}) {
  const resolvedTarget = resolve(targetDir);
  const manifestPath = join(resolvedTarget, "spine-sync.manifest.json");
  if (!existsSync(manifestPath)) {
    throw new Error(`Missing spine-sync.manifest.json in ${resolvedTarget}`);
  }
  const recorded = JSON.parse(readFileSync(manifestPath, "utf8"));
  const problems = [];
  for (const [relPath, expectedHash] of Object.entries(recorded.outputs ?? {})) {
    const filePath = join(resolvedTarget, relPath);
    if (!existsSync(filePath)) {
      problems.push(`${relPath} is missing`);
      continue;
    }
    const actualHash = sha256(readFileSync(filePath, "utf8"));
    if (actualHash !== expectedHash) {
      problems.push(`${relPath} hash mismatch (edited outside canonical sync)`);
    }
  }
  const lockPath = join(resolvedTarget, "spine-contract.lock.json");
  if (!existsSync(lockPath)) {
    problems.push("spine-contract.lock.json is missing");
  } else {
    const lock = JSON.parse(readFileSync(lockPath, "utf8"));
    if (lock.sourceCommit !== recorded.sourceCommit) {
      problems.push("spine-contract.lock.json sourceCommit differs from spine-sync.manifest.json");
    }
  }
  const syncLockPath = join(resolvedTarget, "spine-sync.lock.json");
  if (!existsSync(syncLockPath)) {
    problems.push("spine-sync.lock.json is missing");
  } else {
    const syncLock = JSON.parse(readFileSync(syncLockPath, "utf8"));
    if (syncLock.sourceCommit !== recorded.sourceCommit) {
      problems.push("spine-sync.lock.json sourceCommit differs from spine-sync.manifest.json");
    }
  }
  if (options.source) {
    const headCommit = resolveHeadCommit(resolve(options.source), "HEAD", options.headCommit);
    if (recorded.sourceCommit !== headCommit) {
      problems.push(
        `consumer drift: pins ${String(recorded.sourceCommit).slice(0, 9)}, canonical HEAD is ${headCommit.slice(0, 9)}`
      );
    }
  }
  if (problems.length > 0) {
    throw new Error(`Sync check failed:\n  - ${problems.join("\n  - ")}`);
  }
  return recorded;
}

export async function commitAndOpenPullRequest(
  targetDir,
  { consumer, sourceRepository, sourceCommit, requiresCompatibilityReview, githubToken, dryRun = false, push = false, openPr = false }
) {
  const resolvedTarget = resolve(targetDir);
  const shortSha = sourceCommit.slice(0, 9);
  const syncBranch = `sync/canonical-${shortSha}`;
  const commitMessage = `chore(sync): synchronize frontend-safe contracts from ${sourceRepository}@${shortSha} [skip-canonical-sync]`;

  if (dryRun) {
    return { syncBranch, commitMessage, committed: false, pushed: false, prUrl: null };
  }

  git(resolvedTarget, ["checkout", "-B", syncBranch]);
  git(resolvedTarget, ["add", "-A"]);
  const statusOut = git(resolvedTarget, ["status", "--porcelain"]).trim();
  if (!statusOut) {
    return { syncBranch, commitMessage, committed: false, pushed: false, prUrl: null, noChanges: true };
  }

  git(resolvedTarget, ["commit", "-m", commitMessage]);
  const targetCommitSha = git(resolvedTarget, ["rev-parse", "HEAD"]).trim();

  if (push) {
    git(resolvedTarget, ["push", "-u", "origin", syncBranch]);
  }

  let prUrl = null;
  if (openPr) {
    if (!githubToken) {
      throw new Error("open-pr requires a scoped GitHub App installation token / GITHUB_TOKEN");
    }
    const reviewNote = requiresCompatibilityReview
      ? "\n\n> **Compatibility Review Required:** Canonical contract/schema paths changed in this commit."
      : "";
    const res = await fetch(`https://api.github.com/repos/${consumer.repository}/pulls`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "User-Agent": "spineworkspace-canonical-sync",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      body: JSON.stringify({
        title: `chore(sync): canonical contracts @ ${shortSha}`,
        head: syncBranch,
        base: consumer.defaultBranch || "main",
        body: `One-way canonical synchronization from \`${sourceRepository}@${sourceCommit}\`.\n\n- Consumer: \`${consumer.repository}\`${reviewNote}`,
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`GitHub PR creation failed (${res.status}): ${text.slice(0, 300)}`);
    }
    const pr = await res.json();
    prUrl = pr.html_url ?? null;
  }

  return { syncBranch, commitMessage, targetCommitSha, committed: true, pushed: push, prUrl };
}

async function main() {
  const cmd = process.argv[2];
  if (!cmd) {
    console.error("Usage: canonical-sync-runner.mjs <plan|sync|check> [options]");
    process.exit(2);
  }
  if (cmd === "plan") {
    const source = resolve(arg("--source") || process.cwd());
    const result = planSynchronization(source, {
      base: arg("--base"),
      head: arg("--head"),
      changedFilesCsv: arg("--changed-files"),
    });
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  if (cmd === "sync") {
    const source = resolve(arg("--source") || process.cwd());
    const consumer = arg("--consumer");
    const targetDir = arg("--target-dir");
    if (!consumer || !targetDir) {
      console.error("sync requires --consumer and --target-dir");
      process.exit(2);
    }
    const explicitCommit = arg("--commit");
    const result = await syncToTargetDir(source, consumer, targetDir, {
      head: arg("--head"),
      headCommit: explicitCommit,
      base: arg("--base"),
      dryRun: hasFlag("--dry-run"),
    });
    let gitResult = null;
    if (hasFlag("--git-commit") || hasFlag("--push") || hasFlag("--open-pr")) {
      const plan = planSynchronization(source, { head: arg("--head"), headCommit: explicitCommit, base: arg("--base") });
      gitResult = await commitAndOpenPullRequest(targetDir, {
        consumer: result.consumer,
        sourceRepository: result.syncManifestObj.sourceRepository,
        sourceCommit: result.commit,
        requiresCompatibilityReview: plan.requiresCompatibilityReview,
        githubToken: process.env.GITHUB_INSTALLATION_TOKEN || process.env.GITHUB_TOKEN,
        dryRun: hasFlag("--dry-run"),
        push: hasFlag("--push"),
        openPr: hasFlag("--open-pr"),
      });
    }
    console.log(
      JSON.stringify(
        {
          ok: true,
          consumer,
          sourceCommit: result.commit,
          contractVersion: result.lockPayload.contractVersion,
          dryRun: hasFlag("--dry-run"),
          ...(gitResult ? { git: gitResult } : {}),
        },
        null,
        2
      )
    );
    return;
  }
  if (cmd === "check") {
    const targetDir = arg("--target-dir");
    if (!targetDir) {
      console.error("check requires --target-dir");
      process.exit(2);
    }
    const recorded = checkTargetDir(targetDir, { source: arg("--source") });
    console.log(
      `✓ canonical sync verified — ${recorded.sourceRepository}@${String(recorded.sourceCommit).slice(0, 9)}`
    );
    return;
  }
  console.error(`Unknown subcommand "${cmd}"`);
  process.exit(2);
}

const isEntrypoint =
  process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  await main();
}
