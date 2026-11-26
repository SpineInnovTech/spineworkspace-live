#!/usr/bin/env bash
set -euo pipefail

fail() { echo "ERROR: $*" >&2; exit 1; }

: "${COMPONENT:?COMPONENT required}"
: "${ENVIRONMENT:?ENVIRONMENT required}"
: "${SERVICE:=core}"
: "${PAGES_TARGET:=web}"
: "${DRY_RUN:=true}"
case "$DRY_RUN" in true|false) ;; *) fail "invalid DRY_RUN: $DRY_RUN" ;; esac

if [[ "$ENVIRONMENT" = prod && "$DRY_RUN" != true ]]; then
  # The generic publisher does not run the protected production gates or
  # capture the fleet rollback receipt. Confirmation flags cannot replace them.
  echo "Live production must use scripts/release/circleci-production.sh (daily/hotfix); generic publishing cannot bypass its gates and rollback evidence." >&2
  exit 1
fi

case "$COMPONENT" in
  services)
    if [ "$ENVIRONMENT" = "dev" ]; then
      node scripts/circleci/publish-dev.mjs "$SERVICE" "$DRY_RUN"
    else
      args=(--environment "$ENVIRONMENT" --service "$SERVICE")
      if [ "$DRY_RUN" = "true" ]; then args+=(--dry-run); fi
      if [ "$ENVIRONMENT" = "prod" ]; then args+=(--confirm-production); fi
      pnpm run release:deploy -- "${args[@]}"
    fi
    ;;

  gateway)
    if [ "$ENVIRONMENT" = "dev" ]; then
      node scripts/circleci/publish-dev.mjs gateway "$DRY_RUN"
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
    [ "$ENVIRONMENT" != dev ] || fail "Frontend remote dev has no explicit isolated Worker mapping; use local development or the protected production lane"
    # Compatibility parameter name; the applications now publish Workers.
    # One Auth is served by the Gateway (auth.spineworkspace.com); there is no auth frontend to publish.
    [ "$PAGES_TARGET" != auth ] || fail "auth is served by services/gateway; it has no frontend publish target"
    bash scripts/circleci/publish-frontend.sh "$PAGES_TARGET" "$ENVIRONMENT" "$DRY_RUN"
    if [ "$DRY_RUN" = true ]; then rm -f /tmp/cc_release_planned; fi
    ;;

  *)
    fail "invalid COMPONENT: $COMPONENT"
    ;;
esac
