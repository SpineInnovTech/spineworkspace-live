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

  pages) # Compatibility selector: frontend publication now uses existing OpenNext Workers.
    case "$DRY_RUN" in true|false) ;; *) fail "DRY_RUN must be true or false" ;; esac
    case "$PAGES_TARGET" in
      web)
        package="@spineworkspace/web"
        export NEXT_PUBLIC_API_BASE_URL="${NEXT_PUBLIC_API_BASE_URL:-${VITE_API_BASE_URL:-}}"
        export NEXT_PUBLIC_STREAM_URL="${NEXT_PUBLIC_STREAM_URL:-${VITE_STREAM_URL:-}}"
        export NEXT_PUBLIC_POSTHOG_KEY="${NEXT_PUBLIC_POSTHOG_KEY:-${VITE_POSTHOG_KEY:-}}"
        export NEXT_PUBLIC_SENTRY_DSN="${NEXT_PUBLIC_SENTRY_DSN:-${VITE_SENTRY_DSN:-}}"
        export NEXT_PUBLIC_LANDING_URL="${NEXT_PUBLIC_LANDING_URL:-${VITE_LANDING_URL:-}}"
        export NEXT_PUBLIC_DESCOPE_PROJECT_ID="${NEXT_PUBLIC_DESCOPE_PROJECT_ID:-${VITE_DESCOPE_PROJECT_ID:-}}"
        ;;
      marketing) package="@spineworkspace/marketing" ;;
      auth) fail "Auth browser entry is owned by web; identity protocols retain their service owner." ;;
      *) fail "invalid frontend target: $PAGES_TARGET (web|marketing)" ;;
    esac
    # CI/CLI compatibility entrypoints can validate production, but only the
    # single manual GitHub workflow may activate a frontend production version.
    if [ "$ENVIRONMENT" = prod ] && [ "$DRY_RUN" = false ]; then
      node --input-type=module -e 'import {assertPublisher} from "./scripts/release/frontend-release.mjs"; assertPublisher(process.env)'
      if [ "${FRONTEND_OPERATION:-release}" = rollback ]; then
        pnpm run test:workbench-recovery
        node scripts/release/frontend-release.mjs rollback "$PAGES_TARGET"
        exit 0
      fi
    fi
    if [ "$ENVIRONMENT" = prod ] && [ "$PAGES_TARGET" = web ]; then
      # Preserve existing build-time public identity/Gateway values from the
      # selected Wrangler authority when CI did not supply an explicit value.
      NEXT_PUBLIC_GATEWAY_URL="${NEXT_PUBLIC_GATEWAY_URL:-$(node --input-type=module -e 'import ts from "typescript"; import{readFileSync}from"node:fs"; console.log(ts.parseConfigFileTextToJson("web",readFileSync("apps/web/wrangler.jsonc","utf8")).config.env.prod.vars.NEXT_PUBLIC_GATEWAY_URL || "")')}"
      NEXT_PUBLIC_DESCOPE_PROJECT_ID="${NEXT_PUBLIC_DESCOPE_PROJECT_ID:-$(node --input-type=module -e 'import ts from "typescript"; import{readFileSync}from"node:fs"; console.log(ts.parseConfigFileTextToJson("web",readFileSync("apps/web/wrangler.jsonc","utf8")).config.env.prod.vars.NEXT_PUBLIC_DESCOPE_PROJECT_ID || "")')}"
      export NEXT_PUBLIC_GATEWAY_URL NEXT_PUBLIC_DESCOPE_PROJECT_ID
    fi
    export NEXT_PRIVATE_STANDALONE=true
    export NEXT_PRIVATE_OUTPUT_TRACE_ROOT="$PWD"
    worker_args=()
    if [ "$ENVIRONMENT" = "prod" ]; then worker_args+=(--env prod); fi
    pnpm run test:workbench-recovery
    # Public/workbench packages consume the declared contracts dist exports.
    # Rebuild that one shared dependency before Next/OpenNext resolves types.
    pnpm --filter @spineworkspace/contracts build
    # Worker names, assets, service bindings and domains come from each app's Wrangler configuration.
    pnpm --filter "$package" exec opennextjs-cloudflare build "${worker_args[@]}"
    pnpm --filter "$package" exec tsc --noEmit
    if [ "$DRY_RUN" = "true" ]; then
      pnpm --filter "$package" exec wrangler deploy "${worker_args[@]}" --dry-run
    elif [ "$ENVIRONMENT" = prod ]; then
      node scripts/release/frontend-release.mjs release "$PAGES_TARGET"
    else
      pnpm --filter "$package" exec opennextjs-cloudflare deploy
    fi
    rm -f /tmp/cc_release_planned
    ;;

  *)
    fail "invalid COMPONENT: $COMPONENT"
    ;;
esac
