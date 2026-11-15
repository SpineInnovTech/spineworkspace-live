#!/usr/bin/env bash
# Repository Steward — local runner.
# Executes .github/steward/INSTRUCTION.md against this repo via Devin CLI
# (non-interactive). See .github/steward/README.md for scheduling options.
set -euo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel)"
cd "$REPO_ROOT"

# smart = auto-approve actions a fast model judges safe (branch/PR creation,
# state-branch pushes, read-only checks). Use "dangerous" for fully unattended
# runs, or "accept-edits" if you want to approve exec calls yourself.
PERMISSION_MODE="${STEWARD_PERMISSION_MODE:-smart}"

# Non-interactive mode fails in an untrusted directory (no way to show the
# trust prompt). If this repo is not already trusted, either open it once
# interactively or export STEWARD_EXTRA_ARGS="--respect-workspace-trust false".

exec devin \
  --print \
  --permission-mode "$PERMISSION_MODE" \
  --prompt-file .github/steward/INSTRUCTION.md \
  ${STEWARD_EXTRA_ARGS:-}
