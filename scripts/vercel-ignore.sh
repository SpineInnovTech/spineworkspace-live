#!/usr/bin/env bash

# Vercel Ignored Build Step
# Exit 0 = Skip / Cancel build (No deployment error)
# Exit 1 = Proceed with build

PROJECT="${VERCEL_PROJECT_NAME:-}"

echo "=== Vercel Build Guard ==="
echo "Project Name: '$PROJECT'"

# STRICT LOCK: Only allow 'spineworkspace' to build on Vercel
if [ "$PROJECT" = "spineworkspace" ]; then
  echo "✅ Allowed primary project: '$PROJECT'. Proceeding with build."
  exit 1
fi

# All other projects (spineworkspace-live, spineworkspace-live-7163, code-base-analysis, marketing, etc.)
echo "🛑 Ignored project: '$PROJECT'. Skipping build."
exit 0
