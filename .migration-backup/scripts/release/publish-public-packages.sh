#!/usr/bin/env bash
set -euo pipefail

mode="check"
tag="latest"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --publish)
      mode="publish"
      ;;
    --tag)
      tag="${2:?--tag requires a value}"
      shift
      ;;
    --)
      ;;
    -h|--help)
      cat <<'USAGE'
Usage: pnpm release:packages:check
       pnpm release:packages:publish [-- --tag <npm-tag>]

Checks the current public package set. Publication requires a clean checkout,
an authenticated npm account with access to @spineworkspace, and a new version.
USAGE
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 2
      ;;
  esac
  shift
done

repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cache_dir="$repo_dir/.npm-cache"
packages=(
  "packages/spine-schema"
  "packages/sdk"
)

cd "$repo_dir"

for package_dir in "${packages[@]}"; do
  echo "==> Checking $package_dir"
  pnpm --dir "$package_dir" run typecheck
  if [[ -n "$(node -p "require('./$package_dir/package.json').scripts?.test || ''")" ]]; then
    pnpm --dir "$package_dir" run test
  fi
  pnpm --dir "$package_dir" run pack:check
done

if [[ "$mode" != "publish" ]]; then
  echo "Public package checks passed. Re-run with --publish after committing and authenticating to npm."
  exit 0
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Refusing to publish from a dirty worktree. Commit or stash the changes first." >&2
  exit 1
fi

npm whoami --cache "$cache_dir" >/dev/null

for package_dir in "${packages[@]}"; do
  package_name="$(node -p "require('./$package_dir/package.json').name")"
  package_version="$(node -p "require('./$package_dir/package.json').version")"
  if npm view "${package_name}@${package_version}" version --cache "$cache_dir" >/dev/null 2>&1; then
    echo "Refusing to overwrite existing npm version: ${package_name}@${package_version}" >&2
    exit 1
  fi
done

for package_dir in "${packages[@]}"; do
  echo "==> Publishing $package_dir with npm tag $tag"
  (
    cd "$package_dir"
    npm publish --access public --tag "$tag" --cache ../../.npm-cache
  )
done

echo "Published public SpineWorkspace packages."
