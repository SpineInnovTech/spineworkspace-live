#!/bin/bash
# SpineWorkspace Repo Cleanup — Safe Deletes
# Run from repo root: bash scripts/maintenance/cleanup.sh
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

echo "🧹 SpineWorkspace Repo Cleanup"
echo "Working in: $ROOT"
echo ""

# Editor / AI tool caches
echo "--- Editor & AI tool caches ---"
rm -rf .opencode         && echo "✓ .opencode"
rm -rf .aider.tags.cache.v4 && echo "✓ .aider.tags.cache.v4"
rm -rf .aider.chat.history.md .aider.input.history && echo "✓ aider history files"
rm -rf .v0-ref           && echo "✓ .v0-ref"
rm -rf .playwright-mcp   && echo "✓ .playwright-mcp"
rm -rf .kimi             && echo "✓ .kimi"
echo ""

# Dead/mystery dirs
echo "--- Dead directories ---"
rm -rf twilight-limit-8567 && echo "✓ twilight-limit-8567 (stray CF demo template)"
rm -rf file-mis            && echo "✓ file-mis"
# apps/web.old — kept intentionally
echo "⏭  apps/web.old — skipped (kept)"
echo ""

# Vitest stub (tiny, move to tests if needed)
echo "--- Misc ---"
rm -rf vitest-stubs && echo "✓ vitest-stubs"
echo ""

echo "✅ Done. Run 'git status' to confirm nothing tracked was removed."
