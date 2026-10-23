#!/usr/bin/env bash
set -euo pipefail

fail() { echo "ERROR: $*" >&2; exit 1; }

: "${COMPONENT:?COMPONENT required}"
: "${ENVIRONMENT:?ENVIRONMENT required}"
: "${SERVICE:=core}"
: "${PAGES_TARGET:=web}"
: "${DRY_RUN:=true}"
ENVIRONMENT="$(node scripts/deployment-environment.mjs "$ENVIRONMENT")"

case "$COMPONENT" in
  services)
    if [ "$ENVIRONMENT" = "dev" ]; then
      pnpm run "deploy:${SERVICE}:dev"
    else
      args=(--environment "$ENVIRONMENT" --service "$SERVICE")
      if [ "$DRY_RUN" = "true" ]; then args+=(--dry-run); fi
      if [ "$ENVIRONMENT" = "prod" ]; then args+=(--confirm-production); fi
      pnpm run release:deploy -- "${args[@]}"
    fi
    ;;

  gateway)
    if [ "$ENVIRONMENT" = "dev" ]; then
      pnpm run deploy:gateway:dev
    else
      guard_out="$(node scripts/gateway/deployment-guard.mjs --environment "$ENVIRONMENT")" || fail "gateway deployment guard failed"
      printf '%s\n' "$guard_out"
      if printf '%s\n' "$guard_out" | grep -qx "SKIP DEPLOY"; then
        echo "Gateway source/config hash matches the deployment record — skipping publish."
        rm -f /tmp/cc_release_planned
        exit 0
      fi
      args=(--environment "$ENVIRONMENT" --service gateway)
      if [ "$DRY_RUN" = "true" ]; then args+=(--dry-run); fi
      if [ "$ENVIRONMENT" = "prod" ]; then args+=(--confirm-production); fi
      pnpm run release:deploy -- "${args[@]}"

      if [ "$DRY_RUN" != "true" ]; then
        if [ "$ENVIRONMENT" = "prod" ]; then
          url="https://gateway.spineworkspace.com/health"
        else
          url="https://gateway.test.spineworkspace.com/health"
        fi
        if curl -fsS --retry 5 --retry-delay 3 --max-time 20 "$url"; then
          echo "Gateway smoke passed for $url"
        else
          echo "ERROR: Gateway smoke failed for $url — rolling back." >&2
          pnpm exec wrangler rollback -c services/gateway/wrangler.toml --env "$ENVIRONMENT" --yes || true
          git checkout -- docs/operations/gateway-deployment-record.json || true
          exit 1
        fi
      fi
    fi
    ;;

  pages)
    if [ "$PAGES_TARGET" = "web" ]; then
      export NEXT_PUBLIC_API_BASE_URL="${VITE_API_BASE_URL:-}"
      export NEXT_PUBLIC_STREAM_URL="${VITE_STREAM_URL:-}"
      export NEXT_PUBLIC_POSTHOG_KEY="${VITE_POSTHOG_KEY:-}"
      export NEXT_PUBLIC_SENTRY_DSN="${VITE_SENTRY_DSN:-}"
      export NEXT_PUBLIC_LANDING_URL="${VITE_LANDING_URL:-}"
      export NEXT_PUBLIC_DESCOPE_PROJECT_ID="${VITE_DESCOPE_PROJECT_ID:-}"
      pnpm --filter @spineworkspace/web build
      project="spineworkspace"
      output="apps/web/out"
    elif [ "$PAGES_TARGET" = "marketing" ]; then
      pnpm --filter @spineworkspace/marketing build
      project="spineworkspace-marketing"
      output="apps/marketing/out"
    elif [ "$PAGES_TARGET" = "auth" ]; then
      pnpm --filter @spineworkspace/one-access-auth build
      if [ "$DRY_RUN" != "true" ]; then
        fail "PAGES_TARGET=auth build OK but Pages publish is not wired (needs static/OpenNext output); use dry-run until ops adds deploy target"
      fi
      echo "dry run — built auth (one-access), not publishing."
      rm -f /tmp/cc_release_planned
      exit 0
    else
      fail "invalid PAGES_TARGET: $PAGES_TARGET (web|marketing|auth)"
    fi

    if [ "$DRY_RUN" = "true" ]; then
      echo "dry run — built $PAGES_TARGET, not publishing."
      rm -f /tmp/cc_release_planned
      exit 0
    fi

    if [ "$ENVIRONMENT" = "prod" ]; then
      branch="main"
    else
      branch="$ENVIRONMENT"
    fi
    pnpm exec wrangler pages deploy "$output" \
      --project-name="$project" \
      --branch="$branch" \
      --commit-dirty=true
    ;;

  *)
    fail "invalid COMPONENT: $COMPONENT"
    ;;
esac
