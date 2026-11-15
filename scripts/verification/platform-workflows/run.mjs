import { spawn, execFileSync } from "node:child_process";
import {
  createWriteStream,
  mkdirSync,
  cpSync,
  symlinkSync,
  existsSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { createServer } from "node:net";
import { createRequire } from "node:module";
import { verificationEnvironment } from "../run-verification.mjs";
const directory = fileURLToPath(new URL(".", import.meta.url));
const repo = resolve(directory, "../../..");
const fixture = mkdtempSync(join(tmpdir(), "spine-console-workflows-"));
const output = process.argv[2]
  ? resolve(process.argv[2])
  : mkdtempSync(join(tmpdir(), "spine-console-proof-"));
const readiness = process.argv.slice(3).includes("--readiness");
const readinessPath = process.argv
  .slice(3)
  .find((value) => value.startsWith("--readiness-path="))
  ?.slice("--readiness-path=".length);
const integrationReadiness = process.argv.slice(3).includes("--integration-readiness");
const registryReadiness = process.argv.slice(3).includes("--registry-readiness");
const domainRoles = process.argv.slice(3).includes("--domain-roles");
const personalContinuity = process.argv.slice(3).includes("--personal-continuity");
const twinOwner = process.argv.slice(3).includes("--twin-owner");
if ([readiness, integrationReadiness, registryReadiness, domainRoles, twinOwner, personalContinuity].filter(Boolean).length > 1)
  throw new Error("Choose one browser proof mode per run");
mkdirSync(output, { recursive: true });
async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No local address");
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve()))
  );
  return address.port;
}
const appPort = await freePort(),
  gatewayPort = await freePort();
const appOrigin = `http://127.0.0.1:${appPort}`,
  gatewayOrigin = `http://127.0.0.1:${gatewayPort}`;
const env = verificationEnvironment("candidate-fixtures");
Object.assign(env, {
  PATH: dirname(process.execPath) + ":" + process.env.PATH,
  NEXT_TELEMETRY_DISABLED: "1",
  IW_GATEWAY_URL: gatewayOrigin,
  NEXT_PUBLIC_IW_API_URL: gatewayOrigin,
  ONE_ACCESS_LOGIN_URL: gatewayOrigin + "/login",
  SPINE_PLATFORM_OWNER_TENANTS: registryReadiness ? "ops" : "fixture-operator-org",
  FIXTURE_REPO_ROOT: repo,
  FIXTURE_APP_ORIGIN: appOrigin,
  FIXTURE_GATEWAY_ORIGIN: gatewayOrigin,
  FIXTURE_OUTPUT_DIRECTORY: output,
  FIXTURE_INTEGRATION_READINESS: integrationReadiness ? "1" : "0",
  ...(readinessPath ? { FIXTURE_READINESS_PATH: readinessPath } : {}),
});
const children = [];
function start(name, args, cwd) {
  const log = createWriteStream(join(output, name + ".log"));
  const child = spawn(process.execPath, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  children.push(child);
  return child;
}
async function ready(url, process) {
  for (let i = 0; i < 120; i++) {
    if (process.exitCode !== null) throw new Error("Fixture process stopped");
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1000) });
      if (response.status < 500) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("Fixture server did not become ready");
}
try {
  for (const file of execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard", "apps/platform"],
    { cwd: repo, encoding: "utf8" }
  )
    .split("\0")
    .filter(Boolean)) {
    if (file.split("/").some((part) => part.startsWith(".env")) || !existsSync(join(repo, file)))
      continue;
    mkdirSync(dirname(join(fixture, file)), { recursive: true });
    cpSync(join(repo, file), join(fixture, file));
  }
  for (const file of [
    "package.json",
    "pnpm-workspace.yaml",
    "pnpm-lock.yaml",
    "tsconfig.base.json",
  ])
    cpSync(join(repo, file), join(fixture, file));
  for (const file of ["node_modules", "packages", "apps/platform/node_modules"])
    symlinkSync(join(repo, file), join(fixture, file), "dir");
  const config = join(fixture, "apps/platform/next.config.mjs");
  writeFileSync(
    config,
    readFileSync(config, "utf8").replace(
      "const nextConfig = {",
      `const nextConfig = {\n  webpack(config) { config.cache = false; ${integrationReadiness ? `config.resolve.alias["@nangohq/frontend"] = ${JSON.stringify(join(directory, "nango-connect-ui-fixture.mjs"))};` : ""} return config; },`
    )
  );
  let gatewayScript = join(directory, "gateway.mjs");
  if (registryReadiness || domainRoles || twinOwner || personalContinuity) {
    const require = createRequire(new URL("../../../package.json", import.meta.url));
    gatewayScript = join(fixture, personalContinuity ? "personal-continuity-owner.mjs" : twinOwner ? "twin-owner.mjs" : domainRoles ? "domain-roles-owner.mjs" : "registry-owner.mjs");
    const buildTools = createRequire(
      require.resolve("tsup/package.json", { paths: [join(repo, "packages/contracts")] })
    );
    buildTools("esbuild").buildSync({
      entryPoints: [join(directory, personalContinuity ? "personal-continuity-owner-fixture.ts" : twinOwner ? "twin-owner-fixture.ts" : domainRoles ? "domain-roles-owner-fixture.ts" : "registry-owner-fixture.ts")],
      outfile: gatewayScript,
      ...((twinOwner || personalContinuity) ? { alias: { "@spineworkspace/cloudflare-adapters": join(directory, personalContinuity ? "personal-continuity-model-fixture.ts" : "twin-model-fixture.ts") } } : {}),
      bundle: true,
      platform: "node",
      format: "esm",
      target: "node22",
      banner: {
        js: "import { createRequire as fixtureRequire } from 'node:module'; const require = fixtureRequire(import.meta.url);",
      },
    });
  }
  const gateway = start("gateway", ["--experimental-strip-types", gatewayScript], repo);
  await ready(gatewayOrigin + "/fixture-ready", gateway);
  const platform = start(
    "platform",
    [
      join(repo, "apps/platform/node_modules/next/dist/bin/next"),
      "dev",
      "--webpack",
      "-p",
      String(appPort),
      "-H",
      "127.0.0.1",
    ],
    join(fixture, "apps/platform")
  );
  await ready(appOrigin + "/integrate", platform);
  const browser = start(
    "browser",
    [
      "--experimental-strip-types",
      join(
        directory,
        readiness
          ? "readiness-browser.mjs"
          : personalContinuity
            ? "personal-continuity-browser.mjs"
          : twinOwner
            ? "twin-owner-browser.mjs"
          : domainRoles
            ? "domain-roles-browser.mjs"
          : registryReadiness
            ? "registry-browser.mjs"
            : integrationReadiness
              ? "integration-readiness-browser.mjs"
              : "browser.mjs"
      ),
    ],
    repo
  );
  const exit = await new Promise((resolve) => {
    browser.on("close", resolve);
    browser.on("error", () => resolve(-1));
  });
  process.exitCode = exit === 0 ? 0 : 1;
  console.log(JSON.stringify({ fixture: true, exit, output }));
} finally {
  await Promise.all(
    children.map(
      (child) =>
        new Promise((resolve) => {
          if (child.exitCode !== null) return resolve();
          child.once("close", resolve);
          child.kill("SIGTERM");
          const timer = setTimeout(() => child.kill("SIGKILL"), 5000);
          timer.unref();
        })
    )
  );
  // Only the freshly allocated disposable fixture is removed; output remains.
  rmSync(fixture, { recursive: true, force: true });
}
