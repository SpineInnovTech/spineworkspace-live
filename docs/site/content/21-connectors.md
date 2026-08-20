# Connectors: Provider Registry & OAuth

## Overview

Connectors are the bridge between external SaaS platforms and the Spine Workspace's canonical Spine. Each connector encapsulates: authentication, API interaction, normalization to canonical forms, and credential management.

## Connector Types

### Supported Connectors (65+)

| Category | Example Connectors |
|---|---|
| **CRM** | Salesforce, HubSpot, Pipeday, Copper |
| **Support** | Zendesk, Intercom, Freshdesk, ServiceNow |
| **Finance** | Stripe, QuickBooks, Xero, PayPal, Amex |
| **HR** | BambooHR, Workday, Gusto, ADP |
| **Product Management** | Jira, Asana, Trello, Monday.com |
| **Communication** | Slack, Microsoft Teams, Gmail, Outlook |
| **Data Warehouses** | Snowflake, BigQuery, Redshift, Postgres |
| **Analytics** | Mixpanel, Amplitude, Google Analytics |
| **Identity** | Okta, Auth0, Google Workspace, Microsoft Entra |
| **File Storage** | S3, Google Drive, Dropbox, OneDrive |

## Connector Definition

Each connector defines:

### 1. Authentication
- OAuth 2.0 flow (authorization code with PKCE)
- API key rotation
- Service-to-service JWT tokens
- Credential scope: tenant-bound, consented, revocable

### 2. API Interaction
- Endpoint URLs (production/customer-zero/external-users)
- Request/response mapping
- Error handling and retry logic
- Rate limiting and pacing

### 3. Normalization Map
- Provider fields → canonical Spine fields
- Type mapping (string → date, number → currency, person → user reference)
- Formula expressions where needed
- `packages/normalizer/` contains the normalization logic

### 4. Credential Requirements
- Required scopes for each API endpoint
- Token refresh strategy
- Secret storage location (Cloudflare Secrets Store)
- Rotation policy

## Connector Lifecycle

### 1. Registration
- New connector proposal → architecture review (Stop-Ship Rule #8)
- Connector definition written in TypeScript
- OAuth config drafted
- Governance approval required (approval_required gate)

### 2. Deployment
- `wrangler.toml` config per connector (or shared config)
- Credentials stored in Cloudflare Secrets Store
- D1 schema migrations for connector tables
- Testing in customer-zero environment first

### 3. Monitoring
- Connection health checks
- OAuth token expiration monitoring
- Error rate monitoring
- Credential rotation reminders

### 4. Decommission
- Graceful traffic shift
- Credential revocation
- Spine entity cleanup
- Migration path documentation

## Connector → Spine Flow

```text
External System
    │
    ▼
OAuth Authentication
    │
    ▼
API Calls → Normalization
    │
    ▼
Canonical Spine Entities (D1)
    │
    ▼
Projection Refresh (Workbench)
```

## Key Files

- `wrangler.customer-zero.toml` — Customer Zero env routes
- `wrangler.external-users.toml` — External users env config
- `packages/connector/src/` — Connector definitions and OAuth
- `packages/normalizer/src/` — Normalization maps and formulas
- `docs/internal/sql-migrations/` — Connector DB schemas (flow-a, d1)
- `flow_contracts.yaml` — Flow A/B/C definitions
- `services/*/wrangler.toml` — Individual service configs (52 total)