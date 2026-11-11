import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { builtinModules, createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)), "../../..");
const output = resolve(process.argv[2] ?? join(tmpdir(), "spine-retained-projection-proof"));
const isolated = realpathSync(mkdtempSync(join(tmpdir(), "spine-retained-without-apps-")));
const require = createRequire(join(root, "packages/contracts/package.json"));
const tools = createRequire(require.resolve("tsup/package.json"));
const { build } = tools("esbuild");
mkdirSync(output, { recursive: true });
const hash = (value) => createHash("sha256").update(value).digest("hex");
try {
  const files = execFileSync(
    "git",
    [
      "ls-files",
      "-z",
      "--cached",
      "--others",
      "--exclude-standard",
      "packages",
      "services",
      "config",
    ],
    { cwd: root, encoding: "utf8" }
  )
    .split("\0")
    .filter(Boolean);
  for (const file of files) {
    if (
      file
        .split("/")
        .some(
          (part) =>
            part.startsWith(".env") || ["node_modules", "dist", ".next", ".wrangler"].includes(part)
        )
    )
      continue;
    if (!existsSync(join(root, file))) continue;
    mkdirSync(dirname(join(isolated, file)), { recursive: true });
    cpSync(join(root, file), join(isolated, file), { dereference: true });
  }
  for (const file of ["package.json", "tsconfig.base.json"])
    cpSync(join(root, file), join(isolated, file));
  const fixtureEntry = "scripts/verification/retained-projection/test/fixture.ts";
  mkdirSync(dirname(join(isolated, fixtureEntry)), { recursive: true });
  cpSync(join(root, fixtureEntry), join(isolated, fixtureEntry));
  const workspace = new Map();
  for (const group of ["packages", "services"]) {
    for (const directory of readdirSync(join(isolated, group))) {
      const location = join(isolated, group, directory);
      if (!existsSync(join(location, "package.json"))) continue;
      const manifest = JSON.parse(readFileSync(join(location, "package.json"), "utf8"));
      workspace.set(manifest.name, { location, manifest });
      const installed = join(root, group, directory, "node_modules");
      if (existsSync(installed)) symlinkSync(installed, join(location, "node_modules"), "dir");
    }
  }
  symlinkSync(join(root, "node_modules"), join(isolated, "node_modules"), "dir");
  assert.equal(existsSync(join(isolated, "apps")), false);
  const sourceResolutions = new Set();
  function resolveExport(value) {
    if (typeof value === "string") return value;
    if (value && typeof value === "object")
      return resolveExport(value.source ?? value.import ?? value.default ?? value.require);
    return null;
  }
  const workspacePlugin = {
    name: "isolated-retained-workspace",
    setup(builder) {
      builder.onResolve({ filter: /^[^./]/ }, (args) => {
        const name = args.path.startsWith("@")
          ? args.path.split("/").slice(0, 2).join("/")
          : args.path.split("/")[0];
        const item = workspace.get(name);
        if (!item) return null;
        const subpath = args.path === name ? "." : "." + args.path.slice(name.length);
        let target = resolveExport(item.manifest.exports?.[subpath]);
        if (!target && typeof item.manifest.exports === "string" && subpath === ".")
          target = item.manifest.exports;
        if (!target) {
          for (const [pattern, value] of Object.entries(item.manifest.exports ?? {})) {
            const star = pattern.indexOf("*");
            if (
              star < 0 ||
              !subpath.startsWith(pattern.slice(0, star)) ||
              !subpath.endsWith(pattern.slice(star + 1))
            )
              continue;
            const matched = subpath.slice(star, subpath.length - (pattern.length - star - 1));
            target = resolveExport(value)?.replaceAll("*", matched);
            if (target) break;
          }
        }
        target ??= subpath === "." ? (item.manifest.main ?? "./src/index.ts") : subpath;
        // Build each retained workspace dependency from its source, never old emitted artifacts.
        if (target.replace(/^\.\//, "").startsWith("dist/")) {
          const candidate = target
            .replace(/^\.\/dist\/|^dist\//, "./src/")
            .replace(/\.(mjs|cjs|js)$/, ".ts");
          if (!existsSync(join(item.location, candidate)))
            throw new Error(`Missing retained source for ${args.path}`);
          target = candidate;
          sourceResolutions.add(args.path);
        }
        const resolved = resolve(item.location, target);
        assert.ok(resolved.startsWith(isolated + "/"));
        assert.ok(existsSync(resolved), `Retained package export missing: ${args.path}`);
        return { path: resolved };
      });
    },
  };
  const external = [
    ...builtinModules,
    ...builtinModules.map((name) => `node:${name}`),
    "cloudflare:workers",
    "cloudflare:sockets",
  ];
  const common = {
    absWorkingDir: isolated,
    bundle: true,
    target: "es2022",
    metafile: true,
    logLevel: "silent",
    plugins: [workspacePlugin],
    external,
    sourcemap: false,
  };
  const builds = [];
  for (const [name, entry, platform, format] of [
    ["gateway", "services/gateway/src/index.ts", "browser", "esm"],
    ["projection-fixture", fixtureEntry, "node", "cjs"],
  ]) {
    const outfile = join(isolated, `${name}.${format === "cjs" ? "cjs" : "mjs"}`);
    const result = await build({ ...common, entryPoints: [entry], outfile, platform, format });
    const inputs = Object.keys(result.metafile.inputs)
      .map((input) => {
        const absolute = realpathSync(isAbsolute(input) ? input : resolve(isolated, input));
        assert.ok(!absolute.split("/").includes("apps"), `Frontend in retained graph: ${input}`);
        if (absolute.startsWith(isolated + "/")) return relative(isolated, absolute);
        assert.ok(
          absolute.includes("/node_modules/"),
          `Original project source escaped isolation: ${input}`
        );
        return "third-party/" + absolute.slice(absolute.indexOf("/node_modules/") + 14);
      })
      .sort();
    assert.ok(inputs.some((input) => input.startsWith("packages/workbench-config/")));
    assert.ok(inputs.some((input) => input.startsWith("packages/projection-engine/")));
    const graph = {
      inputs,
      outputs: Object.values(result.metafile.outputs).map(({ bytes, imports }) => ({
        bytes,
        imports,
      })),
    };
    writeFileSync(join(output, `${name}-graph.json`), JSON.stringify(graph, null, 2) + "\n");
    builds.push({
      name,
      inputCount: inputs.length,
      frontendInputs: 0,
      originalProjectSourceInputs: 0,
      bytes: readFileSync(outfile).length,
      sha256: hash(readFileSync(outfile)),
    });
  }
  const run = execFileSync(process.execPath, [join(isolated, "projection-fixture.cjs")], {
    cwd: isolated,
    encoding: "utf8",
    timeout: 30_000,
    env: {
      PATH: dirname(process.execPath),
      NODE_ENV: "test",
      RETAINED_PROJECTION_RECEIPT: join(output, "projection-read.json"),
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  assert.equal(run.trim(), "retained-projection-fixture: passed");
  const receipt = {
    fixture: true,
    appsPhysicallyAbsent: true,
    noSourceOrPackageMutation: true,
    noHostedCalls: true,
    builtFromSourceExports: [...sourceResolutions].sort(),
    builds,
    projection: JSON.parse(readFileSync(join(output, "projection-read.json"), "utf8")),
    limitation:
      "Authenticated projection context and canonical rows are fixtures. This proves retained build/read independence from apps, not live identity/data or relocation of Web-owned governed authority (G15).",
  };
  writeFileSync(join(output, "retained-projection.json"), JSON.stringify(receipt, null, 2) + "\n");
  console.log(
    JSON.stringify({
      fixture: true,
      appsPhysicallyAbsent: true,
      builds: builds.map(({ name, inputCount }) => ({ name, inputCount })),
      cases: receipt.projection.cases.length,
    })
  );
} finally {
  rmSync(isolated, { recursive: true, force: true });
}
