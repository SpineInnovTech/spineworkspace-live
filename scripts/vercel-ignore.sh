#!/usr/bin/env bash

# Vercel Ignored Build Step
# Exit 0 = Skip / Cancel build (No deployment error)
# Exit 1 = Proceed with build

PROJECT="${VERCEL_PROJECT_NAME:-}"
TEAM="${VERCEL_ORG_ID:-}"

echo "=== Vercel Build Guard ==="
echo "Project: '$PROJECT'"

# If running on Vercel and the project is one of the redundant/stale profiles:
# Only allow 'spineworkspace' and 'integratewise-live' under SpineWorkspace
if [ -n "$PROJECT" ]; then
  case "$PROJECT" in
    "spineworkspace"|"integratewise-live")
      echo "✅ Allowed primary project: '$PROJECT'. Proceeding with build."
      exit 1
      ;;
    *)
      echo "🛑 Ignored project: '$PROJECT'. Skipping build."
      exit 0
      ;;
  esac
fi

# Fallback: if VERCEL_PROJECT_NAME is not set, proceed normally
exit 1
