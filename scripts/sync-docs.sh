#!/bin/bash
# Sync internal docs from integratewise-live/docs/ to integratewise-docs/docs/internal/
#
# Usage:
#   ./scripts/sync-docs.sh /path/to/integratewise-docs
#
# This copies all internal docs to the docs site's internal section.
# Run after updating any doc in integratewise-live/docs/

set -e

DOCS_REPO="${1:-../integratewise-docs}"
SOURCE="docs"
TARGET="$DOCS_REPO/docs/internal"

if [ ! -d "$DOCS_REPO" ]; then
  echo "Error: Docs repo not found at $DOCS_REPO"
  echo "Usage: ./scripts/sync-docs.sh /path/to/integratewise-docs"
  exit 1
fi

echo "Syncing internal docs..."
echo "  Source: $SOURCE/"
echo "  Target: $TARGET/"

# Create target directories
mkdir -p "$TARGET/architecture"
mkdir -p "$TARGET/product"
mkdir -p "$TARGET/gtm"
mkdir -p "$TARGET/operations"
mkdir -p "$TARGET/design"
mkdir -p "$TARGET/playbooks"
mkdir -p "$TARGET/runbooks"

# Sync each category
echo ""
echo "Syncing tech/ → architecture/"
cp -v "$SOURCE/tech/"*.md "$TARGET/architecture/" 2>/dev/null || echo "  (no files)"

echo ""
echo "Syncing product/"
cp -v "$SOURCE/product/"*.md "$TARGET/product/" 2>/dev/null || echo "  (no files)"

echo ""
echo "Syncing gtm/"
cp -v "$SOURCE/gtm/"*.md "$TARGET/gtm/" 2>/dev/null || echo "  (no files)"

echo ""
echo "Syncing operations/"
cp -v "$SOURCE/operations/"*.md "$TARGET/operations/" 2>/dev/null || echo "  (no files)"

echo ""
echo "Syncing design/"
cp -v "$SOURCE/design/"*.md "$TARGET/design/" 2>/dev/null || echo "  (no files)"

echo ""
echo "Syncing playbooks/"
cp -v "$SOURCE/playbooks/"*.md "$TARGET/playbooks/" 2>/dev/null || echo "  (no files)"

echo ""
echo "Syncing runbooks/"
cp -v "$SOURCE/runbooks/"*.md "$TARGET/runbooks/" 2>/dev/null || echo "  (no files)"

# Generate internal sidebar index
echo ""
echo "Generating internal index..."
cat > "$TARGET/index.md" << 'EOF'
---
layout: doc
title: Internal Documentation
---

# Internal Documentation

> Team-only documentation. Not visible to customers.

## Architecture
- [Architecture Decisions](architecture/ARCHITECTURE_DECISIONS.md)
- [System Data Flow & Twin Activation](architecture/SYSTEM_DATA_FLOW_AND_TWIN_ACTIVATION.md)
- [Entity 360 + Twin Scoring](architecture/ENTITY_360_TWIN_TRIGGER_SCORING_GUARDRAILS.md)
- [Entity Dedup & Identity Resolution](architecture/ENTITY_DEDUP_AND_IDENTITY_RESOLUTION.md)
- [AI Memory & Triage](architecture/FLOW_C_AI_MEMORY_AND_TRIAGE.md)
- [Spine → Twin Boundary](architecture/SPINE_TO_TWIN_BOUNDARY.md)
- [Firebase Architecture Spec](architecture/FIREBASE_ARCHITECTURE_SPEC.md)
- [Account Success Flow Trace](architecture/ACCOUNT_SUCCESS_FLOW_TRACE.md)
- [Flow Trace & BizOps Steps](architecture/FLOW_TRACE_AND_BIZOPS_STEPS.md)

## Product
- [Platform Features (Complete)](product/PLATFORM_FEATURES_COMPLETE.md)
- [Solutions & Product](product/SOLUTIONS_AND_PRODUCT.md)
- [Product Family](product/MULESOFT_PRODUCT_FAMILY.md)
- [Product Slide Deck](product/PRODUCT_SLIDE_DECK.md)
- [CS + BizOps Wedge Deck](product/PRODUCT_DECK_CS_AND_BIZOPS_WEDGE.md)
- [Feature Deck](product/FEATURE_DECK_MULESOFT_ACCOUNT_SUCCESS.md)

## Go-To-Market
- [Account Success GTM](gtm/MULESOFT_ACCOUNT_SUCCESS_GTM.md)
- [BizOps GTM](gtm/BIZOPS_GTM.md)
- [India SMB GTM](gtm/INDIA_SMB_GTM_AND_CONNECTOR_ROADMAP.md)
- [UAE SMB/FZE GTM](gtm/UAE_SMB_FZE_GTM.md)
- [Selling Deck](gtm/SELLING_DECK_MULESOFT_ACCOUNT_SUCCESS.md)
- [Sales & Marketing Content](gtm/SALES_AND_MARKETING_CONTENT.md)
- [Website Playbook](gtm/WEBSITE_AND_MARKETING_PLAYBOOK.md)

## Operations
- [API Reference](operations/API_REFERENCE.md)
- [Deployment Guide](operations/DEPLOYMENT_GUIDE.md)
- [Developer Onboarding](operations/DEVELOPER_ONBOARDING.md)
- [Onboarding to Sync Spec](operations/ONBOARDING_TO_SYNC_SPECIFICATION.md)
- [Verification Checklist](operations/VERIFICATION_ACCOUNT_SUCCESS_AND_BIZOPS.md)
- [UI Defect Plan](operations/UI_DEFECT_AND_REORG_PLAN.md)
- [Change Manifest](operations/CHANGE_MANIFEST_FOR_LIVE_REPO.md)

## Design
- [Figma Design Context](design/FIGMA_DESIGN_CONTEXT.md)
- [Master Marketing Deck](design/MASTER_MARKETING_DECK.md)

## Playbooks
- [Connector Go-Live](playbooks/connector-go-live.md)
- [Release Readiness](playbooks/release-readiness.md)
- [Tenant Onboarding](playbooks/tenant-onboarding-and-initial-hydration.md)

## Runbooks
- [Connector OAuth Troubleshooting](runbooks/connector-oauth-troubleshooting.md)
- [Data Recovery](runbooks/data-recovery.md)
- [Deployment & Rollback](runbooks/deployment-and-rollback.md)
- [Incident Response](runbooks/incident-response.md)
- [Sync Failure & DLQ Redrive](runbooks/sync-failure-and-dlq-redrive.md)
EOF

# Count synced files
TOTAL=$(find "$TARGET" -name "*.md" | wc -l | tr -d ' ')
echo ""
echo "Done. $TOTAL files synced to $TARGET/"
echo ""
echo "Next steps:"
echo "  cd $DOCS_REPO"
echo "  git add docs/internal/"
echo "  git commit -m 'sync: internal docs from integratewise-live'"
echo "  git push"
