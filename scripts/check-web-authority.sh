#!/usr/bin/env bash
# Local Web identity, tenant isolation, approval and verified-outcome contracts.
# Provider execution and fresh-user browser acceptance are separate release gates.
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"
unset DATABASE_URL
export NODE_OPTIONS="${NODE_OPTIONS:-} --experimental-sqlite"

pnpm --filter @spineworkspace/web typecheck

tests=(
  'lib/auth/marketing-entry.test.ts'
  'lib/auth/post-auth-destination.test.ts'
  'lib/auth/post-auth-tenant-selection.test.ts'
  'lib/auth/complete-session-navigation.test.ts'
  'lib/auth/workspace-session-renewal.test.ts'
  'lib/auth/session-mutation.test.ts'
  'components/auth/workspace-session-renewal.test.tsx'
  'app/workspace/layout.test.tsx'
  'lib/auth/tenant-selection.test.ts'
  'lib/server/gateway-transport.test.ts'
  'lib/server/pipeline-review-transport.test.ts'
  'lib/server/scoped-memory-read.test.ts'
  'app/api/memory-promotion/pending/route.test.ts'
  'app/api/memory-promotion/decision/route.test.ts'
  'lib/projection-route-loader.test.ts'
  'lib/onboarding/server-state.test.ts'
  'app/api/auth/session/route.test.ts'
  'app/api/auth/me/route.test.ts'
  'app/api/workbench/mcp-pool/tenant-selection.test.ts'
  'app/api/onboarding/start-workspace/tenant-selection.test.ts'
  'app/api/onboarding/state/route.test.ts'
  'app/api/onboarding/complete-membership/route.test.ts'
  'components/onboarding/workspace-initial-data.test.tsx'
  'components/onboarding/workspace-setup.test.tsx'
  'app/workspace/setup/page.test.tsx'
  'app/onboarding/[step]/page.test.tsx'
  'components/onboarding/discover-onboarding.test.tsx'
  'components/onboarding/discover-onboarding.adversarial.test.tsx'
  'components/auth/neon-auth-view.test.tsx'
  'proxy.adversarial.test.ts'
  'app/api/ai/chat/route.test.ts'
  'app/api/ai/chat/route.adversarial.test.ts'
  'lib/ai-model-discovery.test.ts'
  'app/api/workbench/tool/[tool]/route.test.ts'
  'app/api/workbench/tool/[tool]/route.authority.test.ts'
  'app/api/capability/prepare/route.test.ts'
  'app/api/capability/plan/route.test.ts'
  'app/api/capability/approve/route.test.ts'
  'app/api/capability/approve/prepare-approve.seam.test.ts'
  'app/api/capability/execute/route.test.ts'
  'app/api/capability/verify-receipt/route.test.ts'
  'lib/capability/actor.test.ts'
  'lib/capability/authority-store-isolation.test.ts'
  'lib/capability/authority-store-runtime-target.test.ts'
  'lib/capability/inbox-authority.test.ts'
  'lib/inbox-list.test.ts'
  'lib/inbox-action.test.ts'
  'lib/workbench/governed-capability-flow.test.ts'
  'lib/workbench/use-pending-capability-plans.test.tsx'
  'lib/product-route-ownership.test.ts'
  'components/workbenches/inbox-workbench.test.tsx'
  'components/workbenches/memory-surface-reads.test.tsx'
  'components/workbenches/approvals-workbench.test.tsx'
  'components/projections/work-region-slots.test.tsx'
  'components/projections/work-context-rail.test.tsx'
  'components/projections/domain-view-shell.test.tsx'
  'components/l1/account-success/dashboard.test.tsx'
  'components/workbench/workbench-scoped-context-ribbon.test.tsx'
  'components/projections/canonical-operational-view.test.tsx'
  'components/projections/m2-challenger-mode-bar-and-jump.test.tsx'
  'components/shell/ia-app-shell.test.tsx'
  'components/shell/teleport-navigation.test.ts'
  'components/shell/teleport-switcher.test.tsx'
  'components/global-command-palette.test.tsx'
  'components/projections/capability-input-review.test.tsx'
  'components/core/auth/auth-provider.test.tsx'
  'components/l1/sales/leads-view.test.tsx'
  'components/l1/domain-view-runtime-registry.test.ts'
  'components/platform/connect-host-drawer.test.tsx'
  'components/platform/connect-host-drawer.challenge.test.tsx'
)
# Vitest accepts partially unmatched filters. A missing required suite must fail.
for file in "${tests[@]}"; do
  [[ -f "apps/web/$file" ]] || { echo "Missing required Web authority suite: $file" >&2; exit 1; }
done
pnpm --filter @spineworkspace/web exec vitest run "${tests[@]}"
