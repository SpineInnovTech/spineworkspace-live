#!/bin/sh
set -eu

service=${1:?required service directory}
output=${2:?required deployment directory}
# Never interpolate the build argument into JavaScript or a package selector.
node -e '
  const { readFileSync } = require("node:fs")
  const dir = process.argv[1]
  if (!/^services\/[a-z0-9][a-z0-9_-]*$/.test(dir)) throw Error("Invalid service directory")
  const pkg = JSON.parse(readFileSync(dir + "/package.json", "utf8"))
  if (!pkg.scripts?.build?.trim()) throw Error("Service requires a build script")
' -- "$service"

pnpm install --frozen-lockfile
pnpm -r --filter './packages/*' build
# No checked-in or postinstall artifact can substitute for this compilation.
rm -f "$service/dist/index.js"
pnpm --dir "$service" run build
test -s "$service/dist/index.js"
node --check "$service/dist/index.js"

# pnpm 10 uses the legacy deploy mode for non-injected workspaces.
pnpm --filter "./$service" --fail-if-no-match deploy --prod --legacy "$output"
test -s "$output/dist/index.js"
node --check "$output/dist/index.js"
