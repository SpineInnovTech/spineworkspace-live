#!/usr/bin/env bash
# Integration tests use the real pinned pnpm and a throwaway, offline workspace.
set -euo pipefail
script=$(cd "$(dirname "$0")" && pwd)/build-service.sh
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
mkdir -p packages/base services/demo/dist
printf '%s\n' '{"name":"fixture","private":true,"packageManager":"pnpm@10.4.1"}' >package.json
printf '%s\n' 'packages:' '  - packages/*' '  - services/*' >pnpm-workspace.yaml
printf '%s\n' '{"name":"base","version":"1.0.0","scripts":{"build":"touch ok"}}' >packages/base/package.json
manifest() {
  printf '{"name":"demo","version":"1.0.0","scripts":{"build":"%s"}}\n' "$1" >services/demo/package.json
}
export npm_config_offline=true
manifest "mkdir -p dist && test -f ../../packages/base/ok && echo 'console.log(42)' >dist/index.js"
pnpm install --lockfile-only
sh "$script" services/demo "$tmp/deployed"
test "$(node deployed/dist/index.js)" = 42
reject() {
  if sh "$script" "$1" "$tmp/rejected" >"$tmp/test.log" 2>&1; then
    echo "Unexpected build success for $1" >&2
    exit 1
  fi
  test ! -d "$tmp/rejected"
}
reject ../outside
manifest "exit 17"
reject services/demo
echo 'console.log(42)' >services/demo/dist/index.js
manifest "echo no-output"
reject services/demo
manifest "echo 'const =' >dist/index.js"
reject services/demo
manifest ""
reject services/demo
echo 'Service deployment and all five negative cases passed.'
