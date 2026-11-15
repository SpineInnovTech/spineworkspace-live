#!/usr/bin/env bash
# Creates a source release archive from an immutable Git ref. No dependencies,
# build artefacts, local environment files, or uncommitted changes are copied.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT_DIR"

SOURCE_REF="HEAD"
OUTPUT_DIR="$ROOT_DIR/releases"

usage() {
  cat <<'EOF'
Usage: scripts/release/package-platform.sh [options]

Options:
  --ref <git-ref>       Immutable Git ref to package (default: HEAD)
  --output-dir <path>   Directory for the release archive (default: releases/)
  --help                Show this help

The archive contains tracked source for the selected commit only. If the
working tree is dirty, those changes are intentionally excluded.
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --)
      shift
      ;;
    --ref)
      SOURCE_REF="${2:-}"
      shift 2
      ;;
    --output-dir)
      OUTPUT_DIR="${2:-}"
      shift 2
      ;;
    --help|-h)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

if ! git rev-parse --verify --quiet "${SOURCE_REF}^{commit}" >/dev/null; then
  echo "Not a commit ref: ${SOURCE_REF}" >&2
  exit 2
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Note: the working tree is dirty; packaging committed source from ${SOURCE_REF} only."
fi

COMMIT_SHA="$(git rev-parse "${SOURCE_REF}^{commit}")"
SHORT_SHA="$(git rev-parse --short=12 "${SOURCE_REF}^{commit}")"
VERSION="$(node -p "require('./package.json').version")"
RELEASE_NAME="spineworkspace-platform-v${VERSION}-${SHORT_SHA}"
TIMESTAMP="$(date -u +%Y-%m-%dT%H:%M:%SZ)"

mkdir -p "$OUTPUT_DIR"
ARCHIVE_PATH="$OUTPUT_DIR/${RELEASE_NAME}.tar.gz"
CHECKSUM_PATH="${ARCHIVE_PATH}.sha256"

if [[ -e "$ARCHIVE_PATH" || -e "$CHECKSUM_PATH" ]]; then
  echo "Release output already exists: ${ARCHIVE_PATH}" >&2
  exit 1
fi

STAGE_DIR="$(mktemp -d "${TMPDIR:-/tmp}/spineworkspace-package.XXXXXX")"
trap 'rm -rf "$STAGE_DIR"' EXIT
PACKAGE_DIR="$STAGE_DIR/$RELEASE_NAME"
mkdir -p "$PACKAGE_DIR"

git archive --format=tar "$COMMIT_SHA" | tar -xf - -C "$PACKAGE_DIR"

if [[ ! -f "$PACKAGE_DIR/pnpm-lock.yaml" ]]; then
  echo "The selected commit does not contain pnpm-lock.yaml; refusing to create an unreproducible release." >&2
  exit 1
fi

if find "$PACKAGE_DIR" -type f \( -name '.env' -o -name '.env.local' -o -name '.env.*.local' -o -name '.dev.vars' \) -print -quit | grep -q .; then
  echo "Release source contains a local environment or secret file; refusing to package it." >&2
  exit 1
fi

cat > "$PACKAGE_DIR/RELEASE_MANIFEST.json" <<EOF
{
  "product": "SpineWorkspace",
  "platformVersion": "${VERSION}",
  "sourceRef": "${SOURCE_REF}",
  "commit": "${COMMIT_SHA}",
  "createdAt": "${TIMESTAMP}",
  "deploymentTarget": "Cloudflare Workers",
  "deploymentSurfaces": ["test", "prod"]
}
EOF

tar -czf "$ARCHIVE_PATH" -C "$STAGE_DIR" "$RELEASE_NAME"
node -e 'const { createHash } = require("node:crypto"); const { readFileSync } = require("node:fs"); const [archive, checksum] = process.argv.slice(1); const hash = createHash("sha256").update(readFileSync(archive)).digest("hex"); require("node:fs").writeFileSync(checksum, `${hash}  ${archive.split("/").pop()}\n`);' "$ARCHIVE_PATH" "$CHECKSUM_PATH"

echo "Created ${ARCHIVE_PATH}"
echo "Checksum ${CHECKSUM_PATH}"
