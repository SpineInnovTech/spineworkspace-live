#!/usr/bin/env bash
# Publish `projection-contracts` to the public npm registry under the LIVE `@integratewise` scope.
#
# Why this script exists: four of the five public interface packages are already published under `@integratewise`
# (contracts@1.1.0, sdk@1.2.0, gateway-sdk@0.2.0, connector-contracts@1.0.0 — all with correct `types`), but
# `projection-contracts` was never published under either scope. The repository has since renamed its packages to
# `@spineworkspace/*`, which is not a registry org, so publishing from the workspace would fail with E404.
#
# Rather than rename the whole monorepo back (hundreds of imports, workspace deps and a lockfile), this publishes a
# rewritten copy: the built artefacts are identical, only the package NAME differs. Nothing in the repo changes.
#
# Requires: `npm login` in the shell that runs this, with publish rights to the @integratewise scope.
#
#   bash scripts/release/publish-projection-contracts.sh            # dry run: build, rewrite, pack, inspect
#   bash scripts/release/publish-projection-contracts.sh --publish  # actually publish

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SOURCE_PKG="$REPO_ROOT/packages/projection-contracts"
PUBLISH_NAME="@integratewise/projection-contracts"
WORK="$(mktemp -d)"
DO_PUBLISH=0
VERSION_OVERRIDE=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --publish) DO_PUBLISH=1; shift ;;
    --version) VERSION_OVERRIDE="${2:-}"; shift 2 ;;
    *) echo "unknown argument: $1"; exit 2 ;;
  esac
done

echo "== 1/5 build =="
cd "$SOURCE_PKG"
npx tsup index.ts --format esm,cjs --dts --clean --tsconfig tsconfig.build.json
for f in dist/index.js dist/index.cjs dist/index.d.ts; do
  [[ -f "$f" ]] || { echo "missing $f after build — aborting"; exit 1; }
done

echo "== 2/5 stage a copy with the published name =="
mkdir -p "$WORK/pkg"
# Copy only what ships: manifest + built output + licence if present.
cp package.json "$WORK/pkg/"
cp -r dist "$WORK/pkg/"
[[ -f LICENSE ]] && cp LICENSE "$WORK/pkg/" || true
[[ -f README.md ]] && cp README.md "$WORK/pkg/" || true

node - "$WORK/pkg/package.json" "$PUBLISH_NAME" "$VERSION_OVERRIDE" <<'NODE'
const fs = require("node:fs");
const [file, name, versionOverride] = process.argv.slice(2);
const pkg = JSON.parse(fs.readFileSync(file, "utf8"));
pkg.name = name;
if (versionOverride) pkg.version = versionOverride;
pkg.private = false;
pkg.main = "./dist/index.js";
pkg.module = "./dist/index.js";
pkg.types = "./dist/index.d.ts";
pkg.exports = { ".": { types: "./dist/index.d.ts", import: "./dist/index.js", require: "./dist/index.js" } };
pkg.files = ["dist"];
delete pkg.devDependencies;
delete pkg.scripts;
fs.writeFileSync(file, JSON.stringify(pkg, null, 2) + "\n");
NODE

echo "== 3/5 guard: no private @integratewise/@spineworkspace runtime deps, no source in the entry =="
node - "$WORK/pkg" <<'NODE'
const fs = require("node:fs");
const path = require("node:path");
const dir = process.argv[2];
const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
const deps = Object.keys(pkg.dependencies || {}).filter((d) => /^@(integratewise|spineworkspace)\//.test(d));
if (deps.length) { console.error("refusing to publish: private workspace deps present:", deps); process.exit(1); }
for (const field of ["main", "types"]) {
  const target = path.join(dir, pkg[field]);
  if (!fs.existsSync(target)) { console.error(`refusing to publish: ${field} -> ${pkg[field]} does not exist`); process.exit(1); }
  // `.d.ts` also ends in `.ts`; a declaration file is the goal, a source entry is the defect.
  const isSource = /\.tsx?$/.test(pkg[field]) && !/\.d\.(ts|cts)$/.test(pkg[field]);
  if (isSource) { console.error(`refusing to publish: ${field} points at source`); process.exit(1); }
}
// Every path the manifest advertises must exist in the artefact. The published 1.0.0 pointed `module` and
// `exports.import` at ./dist/index.mjs, which the build never emitted and the tarball therefore never contained — an
// install that succeeds and an import that fails at runtime.
const advertised = [pkg.main, pkg.module, pkg.types, ...Object.values(pkg.exports["."] || {})].filter(Boolean);
const missing = advertised.filter((rel) => !fs.existsSync(path.join(dir, rel)));
if (missing.length) { console.error("refusing to publish: manifest advertises files that are not packed:", missing); process.exit(1); }

console.log("guard ok:", pkg.name, pkg.version, "| advertised files all present");
NODE

echo "== 4/5 pack =="
cd "$WORK/pkg"
TARBALL="$(npm pack --silent)"
echo "packed: $TARBALL"
tar -tzf "$TARBALL" | head -20

echo "== 5/5 external install + strict type check =="
CONSUMER="$(mktemp -d)"
cd "$CONSUMER"
npm init -y >/dev/null 2>&1
npm install "$WORK/pkg/$TARBALL" --no-audit --no-fund >/dev/null 2>&1
node -e "const m=require('$PUBLISH_NAME'); console.log('require ok:', Object.keys(m).length, 'exports')"
cat > index.ts <<'TS'
import * as pc from "@integratewise/projection-contracts";
export const n = Object.keys(pc).length;
TS
printf '{"compilerOptions":{"strict":true,"module":"nodenext","moduleResolution":"nodenext","target":"ES2022","noEmit":true,"skipLibCheck":false},"include":["index.ts"]}' > tsconfig.json
"$REPO_ROOT/node_modules/.bin/tsc" -p tsconfig.json
echo "types ok"

if [[ $DO_PUBLISH -eq 0 ]]; then
  echo
  echo "DRY RUN — nothing published. Artefact: $WORK/pkg/$TARBALL"
  echo "Re-run with --publish to push $PUBLISH_NAME to the registry."
  exit 0
fi

echo "== publishing =="
cd "$WORK/pkg"
npm publish --access public
echo
echo "== verify =="
curl -s -o /dev/null -w "%{http_code} https://registry.npmjs.org/@integratewise%2Fprojection-contracts\n" \
  "https://registry.npmjs.org/@integratewise%2Fprojection-contracts"
