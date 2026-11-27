#!/usr/bin/env bash
# neon-connect.sh — wire a Neon branch into this repo end to end.
#
# Run this for EVERY new Neon connection (new branch, new project, or rotated
# credentials). It is idempotent: safe to re-run on an already-wired branch.
#
# What it does:
#   1. neon link/checkout — pins .neon to the target project + branch
#   2. neon deploy        — applies neon.ts (Neon Auth, AI Gateway, assets bucket)
#   3. neon env pull      — writes Neon-managed vars into .env (DATABASE_URL,
#                           NEON_AUTH_*, NEON_AI_GATEWAY_*, AWS_* bucket creds)
#   4. Secrets Store sync — pushes the fresh pooled DATABASE_URL to Cloudflare
#                           Secrets Store so bound workers (pipeline, admin,
#                           integration-management-mcp) use current credentials
#   5. Verify             — psql ping, neon-auth status, AI Gateway /models,
#                           bucket endpoint check
#
# Usage:
#   scripts/migrate/neon-connect.sh                          # re-sync the linked branch
#   scripts/migrate/neon-connect.sh <branch-name>            # checkout + wire a branch
#   scripts/migrate/neon-connect.sh --project <id> --branch <name>
#
# Requirements: neon CLI authenticated (`neon auth`), wrangler OAuth session
# (`npx wrangler login`) for the Secrets Store step — skipped with a warning
# if wrangler is not authenticated.

set -euo pipefail
cd "$(dirname "$0")/../.."

# ── Cloudflare Secrets Store target (default_secrets_store) ─────────────────
CF_STORE_ID="${CF_STORE_ID:-1fd83fc5881e4cd296ae3c2fbe80693c}"
CF_SECRET_ID="${CF_SECRET_ID:-9a64364b0314404589b90b5cab6d1c21}"   # DATABASE_URL

PROJECT_ID=""
BRANCH=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --project) PROJECT_ID="$2"; shift 2 ;;
    --branch)  BRANCH="$2"; shift 2 ;;
    -h|--help) sed -n '2,30p' "$0"; exit 0 ;;
    *)         BRANCH="$1"; shift ;;
  esac
done

# ── 1. Link / checkout ───────────────────────────────────────────────────────
echo "==> [1/5] Linking Neon context"
if [[ -n "$PROJECT_ID" ]]; then
  neon link --project-id "$PROJECT_ID" ${BRANCH:+--branch "$BRANCH"} ${NEON_ORG_ID:+--org-id "$NEON_ORG_ID"}
elif [[ -n "$BRANCH" ]]; then
  neon checkout "$BRANCH"   # creates the branch if missing, pulls env
else
  echo "    (no target given — using existing .neon context)"
fi

# ── 2. Provision services from neon.ts ───────────────────────────────────────
echo "==> [2/5] Applying neon.ts (auth, aiGateway, buckets)"
neon deploy
# deploy already runs env pull; run again only if neon.ts was absent/skipped
neon env pull >/dev/null 2>&1 || true

# ── 3. Load the pulled env ───────────────────────────────────────────────────
echo "==> [3/5] Loading .env"
set -a; . ./.env; set +a
: "${DATABASE_URL:?neon env pull did not write DATABASE_URL — check .neon context}"

# ── 4. Sync Cloudflare Secrets Store ─────────────────────────────────────────
echo "==> [4/5] Syncing Secrets Store DATABASE_URL"
if env -u CLOUDFLARE_API_TOKEN npx wrangler whoami >/dev/null 2>&1; then
  env -u CLOUDFLARE_API_TOKEN npx wrangler secrets-store secret update "$CF_STORE_ID" \
    --remote --secret-id "$CF_SECRET_ID" --value "$DATABASE_URL" 2>&1 | grep -E "Updated|ERROR" || true
else
  echo "    ⚠ wrangler not OAuth-authenticated — skipping Secrets Store sync."
  echo "      Run: env -u CLOUDFLARE_API_TOKEN npx wrangler login   then re-run this script."
fi

# ── 5. Verify ────────────────────────────────────────────────────────────────
echo "==> [5/5] Verifying"
psql "$DATABASE_URL" -tAc "select 1" >/dev/null && echo "    ✓ Postgres ($DATABASE_URL_UNPOOLED host branch)"
neon neon-auth status -o json 2>/dev/null | grep -q '"baseUrl"\|base_url' && echo "    ✓ Neon Auth live" || echo "    ✗ Neon Auth not responding"
curl -sf -o /dev/null -H "Authorization: Bearer ${NEON_AI_GATEWAY_TOKEN:-}" "${NEON_AI_GATEWAY_BASE_URL:-none}/v1/models" \
  && echo "    ✓ AI Gateway live" || echo "    ✗ AI Gateway check failed"
[[ -n "${AWS_ENDPOINT_URL_S3:-}" ]] && echo "    ✓ Object Storage creds present ($AWS_ENDPOINT_URL_S3)" || echo "    ✗ AWS_ENDPOINT_URL_S3 missing"
neon config plan 2>&1 | grep -q "No changes" && echo "    ✓ neon.ts in sync (no drift)"

echo "==> Done. Branch: $(neon branches list -o json 2>/dev/null | python3 -c "import json,sys;print([b['name'] for b in json.load(sys.stdin) if b.get('current') or b.get('primary')][0])" 2>/dev/null || echo '?')"
