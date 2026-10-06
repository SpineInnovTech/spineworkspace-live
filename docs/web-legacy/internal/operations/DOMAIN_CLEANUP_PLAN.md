# Domain Cleanup Plan

## SpineWorkspace Worker Domains — Post Deep Code Analysis

> **Date**: 2026-05-29  
> **Status**: Ready for Execution  
> **Priority**: High (Enforces Gateway-Only Architecture)

---

## Executive Summary

Based on the deep code analysis, we need to clean up Worker domains to enforce the **Gateway-Only Entry Point** architecture. This plan retires duplicate endpoints, removes staging route overlaps, and establishes `platform.spineworkspace.com` as the internal ops console.

---

## 1. Retire `api.spineworkspace.online`

### Current State

- Custom domain: `api.spineworkspace.online`
- Points to: `hub-api-prod` Worker
- Status: Operational but redundant

### Problem

- Violates "Gateway is the ONLY entry point" principle
- Creates confusion about which API endpoint to use
- Potential security bypass if JWT validation differs
- Maintenance burden for duplicate routing logic

### Action Plan

```bash
# Execute cleanup script
cd /Users/nirmal/Github/spineworkspace-live/scripts
chmod +x cleanup-api-online-domain.sh
./cleanup-api-online-domain.sh
```

### Steps

1. ✅ Remove custom domain from `hub-api-prod` Worker
2. ✅ Set up 301 redirect: `api.spineworkspace.online` → `gateway.spineworkspace.com`
3. ✅ Update any hardcoded references in:
   - Frontend code (check for `VITE_API_BASE_URL` overrides)
   - Documentation
   - External integrations
   - Postman collections / API clients

### Verification

```bash
# Test redirect
curl -I https://api.spineworkspace.online/health
# Should return: 301 Moved Permanently
# Location: https://gateway.spineworkspace.com/health
```

---

## 2. Clean Up Staging Route Overlaps

### Current State

Staging Workers accessible via **both**:

- Custom domain: `staging-hooks.spineworkspace.com`
- Route pattern: `loader-staging.spineworkspace.com/*`

### Problem

- Violates "single entry point per service" principle
- Creates confusion about which hostname to use
- Staging should mirror production architecture

### Action Plan

```bash
# Execute cleanup script
cd /Users/nirmal/Github/spineworkspace-live/scripts
chmod +x cleanup-staging-route-overlaps.sh
./cleanup-staging-route-overlaps.sh
```

### Affected Services

| Worker                          | Keep (Custom Domain)               | Remove (Route Pattern)               |
| ------------------------------- | ---------------------------------- | ------------------------------------ |
| `spineworkspace-loader-staging`  | `staging-loader.spineworkspace.com`  | `loader-staging.spineworkspace.com/*`  |
| `spineworkspace-hooks-staging`   | `staging-hooks.spineworkspace.com`   | `hooks-staging.spineworkspace.com/*`   |
| `spineworkspace-gateway-staging` | `staging-gateway.spineworkspace.com` | `gateway-staging.spineworkspace.com/*` |

### Verification

```bash
# Test staging services via custom domains only
curl https://staging-gateway.spineworkspace.com/health
curl https://staging-hooks.spineworkspace.com/health
curl https://staging-loader.spineworkspace.com/health

# Verify route patterns are removed (should 404)
curl https://gateway-staging.spineworkspace.com/health
# Expected: 404 or no route found
```

---

## 3. Create `platform.spineworkspace.com`

### Purpose

Internal operations dashboard for:

- Tenant management (create, update, delete)
- Worker health monitoring
- Pipeline queue inspection
- Quarantine record review
- Merge candidate approval (HITL)
- Connector status overview
- System metrics and logs

### Action Plan

```bash
# Execute setup script
cd /Users/nirmal/Github/spineworkspace-live/scripts
chmod +x setup-platform-domain.sh
./setup-platform-domain.sh
```

### Steps

1. ✅ Attach custom domain `platform.spineworkspace.com` to `spineworkspace-admin` Worker
2. ✅ Configure Cloudflare Access (email allowlist)
3. ✅ Verify Worker has all necessary bindings:
   - `SPINE_URL`
   - `SPINE_ANON_KEY`
   - D1 binding: `CACHE_DB`
   - KV bindings: `CACHE`, `METRICS`, `CONNECTOR_STATUS`
   - Service bindings: `PIPELINE`, `INTELLIGENCE`, `KNOWLEDGE`

### Cloudflare Access Configuration

```yaml
Application Name: SpineWorkspace platform (Internal Ops)
Subdomain: platform
Domain: spineworkspace.com
Session Duration: 24 hours

Policy:
  Name: Email Allowlist
  Action: Allow
  Include:
    - Emails: nirmal@spineworkspace.com
    - Emails: (add other team members)
```

### Verification

```bash
# Test access (should redirect to Cloudflare Access login)
curl -I https://platform.spineworkspace.com

# After login, test admin endpoints
curl https://platform.spineworkspace.com/admin/tenants
curl https://platform.spineworkspace.com/admin/health
```

---

## 4. Set Up `docs.spineworkspace.com`

### Current State

- Not deployed
- Documentation lives in `spineworkspace-docs` repo (public) and `BrandDocumentations` repo (internal)

### Recommendation

**Static site deployment** (not a Worker)

### Action Plan

#### Option A: GitHub Pages (Public Docs)

```bash
# In spineworkspace-docs repo
# 1. Enable GitHub Pages in repo settings
# 2. Set custom domain: docs.spineworkspace.com
# 3. Add CNAME record in Cloudflare DNS:
#    docs.spineworkspace.com → spineworkspace.github.io
```

#### Option B: Cloudflare Pages (Recommended)

```bash
# 1. Connect spineworkspace-docs repo to Cloudflare Pages
# 2. Build command: (depends on static site generator)
# 3. Output directory: (depends on static site generator)
# 4. Custom domain: docs.spineworkspace.com
```

### Verification

```bash
# Test docs site
curl https://docs.spineworkspace.com
# Should return HTML (not JSON)
```

---

## Updated Endpoint Map (Post-Cleanup)

### Production (Public)

```
app.spineworkspace.com              → React SPA (Cloudflare Pages)
gateway.spineworkspace.com          → Gateway Worker (ONLY API entry)
mcp.spineworkspace.com              → MCP Connector Worker
hooks.spineworkspace.com            → Webhook Ingress Worker
docs.spineworkspace.com             → Static site (GitHub Pages / Cloudflare Pages)
```

### Production (Internal)

```
platform.spineworkspace.com         → Admin Worker (Cloudflare Access gated)
think.spineworkspace.com            → Intelligence Worker
knowledge.spineworkspace.com        → Knowledge Worker
spine.spineworkspace.com            → Pipeline Worker (read-only API)
continuity.spineworkspace.com       → Continuity Worker
```

### Staging

```
staging-gateway.spineworkspace.com  → Gateway Worker (staging)
staging-hooks.spineworkspace.com    → Webhook Ingress Worker (staging)
staging-loader.spineworkspace.com   → Loader Worker (staging)
(All route patterns removed)
```

### Retired

```
❌ api.spineworkspace.online       → 301 redirect to gateway.spineworkspace.com
```

---

## Execution Checklist

### Phase 1: Immediate (Today)

- [ ] Run `cleanup-api-online-domain.sh`
- [ ] Verify redirect: `api.spineworkspace.online` → `gateway.spineworkspace.com`
- [ ] Update hardcoded references in codebase
- [ ] Run `cleanup-staging-route-overlaps.sh`
- [ ] Test staging services via custom domains only

### Phase 2: This Week

- [ ] Run `setup-platform-domain.sh`
- [ ] Configure Cloudflare Access for `platform.spineworkspace.com`
- [ ] Verify admin Worker bindings
- [ ] Test platform dashboard access
- [ ] Set up `docs.spineworkspace.com` (GitHub Pages or Cloudflare Pages)

### Phase 3: Verification

- [ ] All services accessible via custom domains only
- [ ] No duplicate route patterns in staging
- [ ] Gateway is the ONLY public API entry point
- [ ] Platform dashboard accessible with email auth
- [ ] Documentation site live at `docs.spineworkspace.com`

---

## Rollback Plan

If issues arise:

### Rollback `api.spineworkspace.online` Retirement

```bash
# Re-attach custom domain
wrangler deployments domain add api.spineworkspace.online --name hub-api-prod

# Remove redirect rule in Cloudflare Dashboard
```

### Rollback Staging Route Cleanup

```bash
# Re-add route patterns
wrangler routes add "loader-staging.spineworkspace.com/*" --name spineworkspace-loader-staging --env staging
wrangler routes add "hooks-staging.spineworkspace.com/*" --name spineworkspace-hooks-staging --env staging
```

### Rollback Platform Domain

```bash
# Remove custom domain
wrangler deployments domain remove platform.spineworkspace.com --name spineworkspace-admin

# Delete Cloudflare Access application
```

---

## Success Criteria

✅ **Gateway-Only Architecture Enforced**

- All API traffic goes through `gateway.spineworkspace.com`
- No duplicate API endpoints

✅ **Staging Mirrors Production**

- Each staging service has ONE custom domain
- No route pattern overlaps

✅ **Internal Ops Console Established**

- `platform.spineworkspace.com` accessible with email auth
- Admin features available for tenant/worker management

✅ **Documentation Site Live**

- `docs.spineworkspace.com` serves public documentation
- Static site deployment (not Worker)

---

**Document Version**: 1.0  
**Last Updated**: 2026-05-29  
**Author**: Kiro (Infrastructure Cleanup)  
**Review Status**: Ready for Execution
