# Getting Started with Spine Workspace

## Prerequisites

- Cloudflare account with Workers access
- IntegrateWise authentication (One Auth)
- Tenant D1 database configured (Neon control-plane)

## First-Time Setup

### 1. Authenticate

```bash
# Log in through the auth surface
# Your session is managed by @integratewise/one-access
```

### 2. Provision Your Tenant

```bash
# D1 database is provisioned per-tenant via Neon control-plane
# Each tenant gets isolated operational Spine in D1
```

### 3. Create Your First Context

```bash
# The Active Context Bundle materializes from:
# - Operational truth (current state)
# - Knowledge (documents, evidence, chunks)
# - Memory (reviewed continuity, decisions)
# - Signals (real-time data from connected systems)
```

### 4. Your First Projection

```bash
# Projections resolve based on:
# - Identity (who you are)
# - Role (your function)
# - Department (your team)
# - Industry (your vertical)
# - Entity (the customer you're working with)
# - Intent (what you're trying to accomplish)
# - Active context (current knowledge state)
# - Permissions (what you're allowed to do)
# - Entitlements (what you've licensed)
```

### 5. Make Your First Governed Action

```bash
# Every action flows through:
# intent → capability → governance → approval → Hermes → provider → reconciliation → spine → projection refresh
# Governance gate: allowed | approval_required | blocked
```

## Next Steps

- Explore the [Quickstart](02-quickstart.md) for a faster tour
- Dive into [Architecture Overview](10-architecture-overview.md) for the deep picture
- Check [Deployment](41-deployment.md) if you're setting up a new environment