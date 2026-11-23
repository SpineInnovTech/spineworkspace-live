import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { readFile, readdir, mkdir, writeFile, stat, readlink, realpath } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve, dirname, join, isAbsolute, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { frontendBootstrap } from "./frontend-bootstrap.mjs";

const execute = promisify(execFile);
const ACCOUNT = "3b815e3cd31a7ce892c2c65ea8873387";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function activeVersion(data) {
  if (!data.success) throw new Error("Cannot read active deployment");
  const latest = [...(data.result?.deployments || [])].sort((a, b) =>
    b.created_on.localeCompare(a.created_on)
  )[0];
  const versions = latest?.versions || [];
  if (versions.length !== 1 || versions[0].percentage !== 100 || !UUID.test(versions[0].version_id))
    throw new Error(
      "A single active 100% version is required; first deployments require a separate bootstrap"
    );
  return versions[0].version_id;
}
export async function artifactDigest(directory) {
  const hash = createHash("sha256");
  const root = await realpath(directory);
  const contained = (path) => {
    const rel = relative(root, path);
    return rel !== ".." && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
  };
  async function visit(path, label) {
    const entries = (await readdir(path, { withFileTypes: true })).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    for (const entry of entries) {
      const key = `${label}/${entry.name}`;
      const file = join(path, entry.name);
      if (entry.isSymbolicLink()) {
        const target = await readlink(file);
        if (
          isAbsolute(target) ||
          !contained(resolve(path, target)) ||
          !contained(await realpath(file))
        )
          throw new Error("Release artifact symlink escapes artifact directory");
        hash.update(JSON.stringify(["link", key, target]) + "\n");
      } else if (entry.isDirectory()) {
        hash.update(JSON.stringify(["directory", key]) + "\n");
        await visit(file, key);
      } else if (entry.isFile()) {
        const digest = createHash("sha256")
          .update(await readFile(file))
          .digest("hex");
        hash.update(JSON.stringify(["file", key, digest]) + "\n");
      } else {
        throw new Error("Unsupported release artifact file type");
      }
    }
  }
  await visit(directory, ".open-next");
  return hash.digest("hex");
}
export async function publishFrontend(target, environment, dryRun = "true", deps = {}) {
  if (
    !["web", "marketing"].includes(target) ||
    !["test", "prod"].includes(environment) ||
    !["true", "false"].includes(dryRun)
  )
    throw new Error("Expected web|marketing test|prod true|false");
  const root = deps.root || resolve(dirname(fileURLToPath(import.meta.url)), "../..");
  const env = deps.env || process.env;
  const run =
    deps.run ||
    (async (command, args, capture = false) => {
      if (capture) {
        const result = await execute(command, args, { cwd: root, env, maxBuffer: 1024 * 1024 });
        return result.stdout.trim();
      }
      return new Promise((resolveRun, reject) => {
        const child = spawn(command, args, { cwd: root, env, stdio: "inherit" });
        child.once("error", reject);
        child.once("exit", (code, signal) =>
          code === 0 ? resolveRun("") : reject(new Error(`${command} failed (${signal || code})`))
        );
      });
    });
  const fetchImpl = deps.fetch || fetch;
  const live = dryRun === "false";
  if (![undefined, "true", "false"].includes(env.FRONTEND_TEST_BOOTSTRAP))
    throw new Error("FRONTEND_TEST_BOOTSTRAP must be true or false");
  const bootstrapRequested = env.FRONTEND_TEST_BOOTSTRAP === "true";
  if (bootstrapRequested && environment !== "test")
    throw new Error("Frontend bootstrap is restricted to TEST");
  if (live && environment === "prod")
    throw new Error(
      "Live production must use scripts/release/circleci-production.sh; this publisher supports TEST publication and dry runs only"
    );
  let source;
  const verifySource = async () => {
    const requested = env.TARGET_VERSION || env.CIRCLE_SHA1 || "";
    if (
      !/^[a-f0-9]{40}$/i.test(requested) ||
      (env.TARGET_VERSION && env.CIRCLE_SHA1 && env.TARGET_VERSION !== env.CIRCLE_SHA1)
    )
      throw new Error("Release requires one immutable source SHA");
    const current = await run("git", ["rev-parse", "HEAD"], true);
    if (current !== requested || (source && source !== current))
      throw new Error("Selected source differs from checkout");
    if (await run("git", ["status", "--porcelain", "--untracked-files=all"], true))
      throw new Error("Release requires clean source");
    source = current;
  };
  if (live) {
    await verifySource();
    if (env.CLOUDFLARE_ACCOUNT_ID !== ACCOUNT || !env.CLOUDFLARE_API_TOKEN)
      throw new Error("Expected TEST account credentials");
    await run("node", ["scripts/circleci/frontend-smoke.mjs", "--preflight"]);
  }
  // Shared packages such as contracts and sdk publish an uncommitted dist/; build them first.
  await run("pnpm", ["exec", "turbo", "run", "build", `--filter=@spineworkspace/${target}^...`]);
  await run("pnpm", ["--filter", `@spineworkspace/${target}`, "run", `build:cf:${environment}`]);
  const artifact = join(root, `apps/${target}/.open-next`);
  if (
    !(await stat(join(artifact, "worker.js"))).isFile() ||
    !(await stat(join(artifact, "assets"))).isDirectory()
  )
    throw new Error("OpenNext artifacts missing");
  await run("pnpm", [
    "--dir",
    `apps/${target}`,
    "exec",
    "wrangler",
    "deploy",
    "--config",
    "wrangler.jsonc",
    "--env",
    environment,
    "--dry-run",
  ]);
  if (!live) return { status: "dry_run_passed", target, environment, published: false };
  await verifySource();
  const worker = target === "web" ? "spineworkspace-web-test" : "spineworkspace-marketing-test";
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT}/workers/scripts/${worker}/deployments?per_page=5`;
  async function currentVersion() {
    const response = await fetchImpl(endpoint, {
      headers: { Authorization: `Bearer ${env.CLOUDFLARE_API_TOKEN}` },
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok)
      throw new Error(
        `Cannot establish previous/current TEST deployment (HTTP ${response.status})`
      );
    return activeVersion(await response.json());
  }
  const bootstrap = bootstrapRequested ? frontendBootstrap({
    root, target, worker, source, account: ACCOUNT, token: env.CLOUDFLARE_API_TOKEN,
    fetchImpl, readConfig: deps.readConfig,
  }) : null;
  if (bootstrap) await bootstrap.assertAbsent();
  const previous = bootstrap ? null : await currentVersion();
  const receipt = {
    target,
    environment,
    worker,
    source_sha: source,
    artifact_sha256: await artifactDigest(artifact),
    previous_version: previous,
    mode: bootstrap ? "bootstrap" : "update",
    ...(bootstrap ? { bootstrap_marker: bootstrap.marker, bootstrap_hosts: bootstrap.hosts } : {}),
    status: "prepared",
  };
  const reportDir = env.FRONTEND_RELEASE_REPORT_DIR || "/tmp/spine-frontend-release";
  await mkdir(reportDir, { recursive: true });
  const receiptPath = join(reportDir, `${target}-${environment}.json`);
  const save = () =>
    writeFile(
      receiptPath,
      JSON.stringify({ ...receipt, updated_at: new Date().toISOString() }, null, 2) + "\n"
    );
  await save();
  receipt.status = "publication_attempted";
  await save();
  try {
    if (bootstrap) await bootstrap.assertAbsent();
    await run("pnpm", [
      "--filter",
      `@spineworkspace/${target}`,
      "exec",
      "opennextjs-cloudflare",
      "deploy",
      "--env",
      "test",
      ...(bootstrap ? ["--message", bootstrap.marker] : []),
    ]);
    receipt.published_version = await currentVersion();
    if (bootstrap) await bootstrap.assertOwned(receipt.published_version);
    await run("node", ["scripts/circleci/frontend-smoke.mjs", target]);
    if (bootstrap) {
      if (await currentVersion() !== receipt.published_version)
        throw new Error("TEST Worker changed during frontend smoke");
      await bootstrap.assertOwned(receipt.published_version);
    }
    receipt.status = "entry_verified";
    await save();
    return receipt;
  } catch (error) {
    if (bootstrap) {
      receipt.status = "bootstrap_cleanup_attempted";
      await save().catch(() => {});
      try {
        receipt.status = await bootstrap.cleanup(currentVersion);
      } catch {
        receipt.status = "bootstrap_cleanup_blocked";
      }
      await save().catch(() => {});
      throw new Error(`TEST frontend bootstrap failed; ${receipt.status}`, { cause: error });
    }
    receipt.status = "rollback_attempted";
    // Receipt storage must never prevent recovery after a remote mutation.
    await save().catch(() => {});
    try {
      await run("pnpm", [
        "--dir",
        `apps/${target}`,
        "exec",
        "wrangler",
        "rollback",
        previous,
        "--config",
        "wrangler.jsonc",
        "--env",
        "test",
        "--yes",
      ]);
      if ((await currentVersion()) !== previous) throw new Error("Rollback version mismatch");
      receipt.status = "rolled_back";
    } catch {
      receipt.status = "rollback_failed";
    }
    await save().catch(() => {});
    throw new Error(`TEST frontend release failed; ${receipt.status}`, { cause: error });
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    console.log(JSON.stringify(await publishFrontend(...process.argv.slice(2))));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
