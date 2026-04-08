# 50+ Connectors Implementation TODO

> **Goal**: Complete implementation of all 50 connectors with real API integration, sync adapters, and OAuth/API key handlers.

---

## 📊 Current Status Summary

| Status | Count | Connectors |
|--------|-------|------------|
| ✅ **Implemented** | ~15 | Salesforce, HubSpot, Stripe, QuickBooks, Zendesk, Intercom, Slack, Gmail, Notion, GitHub, Jira, Linear, Tableau, Google Drive, Shopify |
| ⚠️ **Partial** | ~10 | Mailchimp, Google Analytics, Mixpanel, Discord, Twilio, Zoom, Xero, Freshbooks, SendGrid, OpenAI |
| ❌ **Placeholder** | ~25 | Pipedrive, Zoho CRM, Freshsales, Close, Help Scout, Front, Freshdesk, Kustomer, Microsoft Teams, WhatsApp Business, HubSpot Marketing, Braze, Marketo, Customer.io, Chargebee, Paddle, Amplitude, Heap, Metabase, GitLab, Bitbucket, Dropbox, OneDrive, Airtable, WooCommerce, BigCommerce, Cohere |

---

## 🎯 Priority Matrix

### P0 - Critical (Core Business)
| # | Connector | Category | Status | Action |
|---|-----------|----------|--------|--------|
| 1 | **Salesforce** | CRM | ✅ | Maintain, add more entity types |
| 2 | **HubSpot** | CRM | ✅ | Maintain, add more entity types |
| 3 | **Stripe** | Payments | ✅ | Maintain, add subscription events |
| 4 | **QuickBooks** | Accounting | ✅ | Complete sync adapter mapping |
| 5 | **Zendesk** | Support | ✅ | Add ticket comments, users |

### P1 - High Priority (Common Stack)
| # | Connector | Category | Status | ETA | Owner |
|---|-----------|----------|--------|-----|-------|
| 6 | **Slack** | Communication | ✅ | - | - |
| 7 | **Gmail** | Communication | ✅ | - | - |
| 8 | **GitHub** | Engineering | ✅ | - | - |
| 9 | **Jira** | Engineering | ⚠️ | 2 days | Need API implementation |
| 10 | **Notion** | Productivity | ✅ | - | - |
| 11 | **Google Drive** | Productivity | ✅ | - | - |
| 12 | **Shopify** | Commerce | ✅ | - | - |
| 13 | **Mailchimp** | Marketing | ⚠️ | 2 days | Complete sync adapter |
| 14 | **Google Analytics** | Analytics | ⚠️ | 3 days | Need GA4 API v1 beta |
| 15 | **Intercom** | Support | ✅ | - | - |

### P2 - Medium Priority (Expansion)
| # | Connector | Category | Status | ETA |
|---|-----------|----------|--------|-----|
| 16 | **Pipedrive** | CRM | ❌ | 3 days |
| 17 | **Zoho CRM** | CRM | ❌ | 3 days |
| 18 | **Freshsales** | CRM | ❌ | 2 days |
| 19 | **Close** | CRM | ❌ | 2 days |
| 20 | **Help Scout** | Support | ❌ | 2 days |
| 21 | **Front** | Support | ❌ | 2 days |
| 22 | **Freshdesk** | Support | ❌ | 2 days |
| 23 | **Kustomer** | Support | ❌ | 2 days |
| 24 | **Microsoft Teams** | Communication | ❌ | 3 days |
| 25 | **Zoom** | Communication | ⚠️ | 2 days |
| 26 | **Twilio** | Communication | ⚠️ | 2 days |
| 27 | **Discord** | Communication | ⚠️ | 2 days |
| 28 | **WhatsApp Business** | Communication | ❌ | 3 days |
| 29 | **HubSpot Marketing** | Marketing | ❌ | 2 days |
| 30 | **Braze** | Marketing | ❌ | 3 days |
| 31 | **Marketo** | Marketing | ❌ | 3 days |
| 32 | **Customer.io** | Marketing | ❌ | 2 days |
| 33 | **SendGrid** | Marketing | ⚠️ | 1 day |

### P3 - Lower Priority (Complete Coverage)
| # | Connector | Category | Status | ETA |
|---|-----------|----------|--------|-----|
| 34 | **Xero** | Accounting | ⚠️ | 2 days |
| 35 | **Freshbooks** | Accounting | ⚠️ | 2 days |
| 36 | **Chargebee** | Billing | ❌ | 2 days |
| 37 | **Paddle** | Billing | ❌ | 2 days |
| 38 | **Amplitude** | Analytics | ❌ | 2 days |
| 39 | **Heap** | Analytics | ❌ | 2 days |
| 40 | **Mixpanel** | Analytics | ⚠️ | 2 days |
| 41 | **Metabase** | Analytics | ❌ | 2 days |
| 42 | **Tableau** | Analytics | ✅ | - |
| 43 | **GitLab** | Engineering | ❌ | 2 days |
| 44 | **Bitbucket** | Engineering | ❌ | 2 days |
| 45 | **Linear** | Engineering | ✅ | - |
| 46 | **Dropbox** | Productivity | ❌ | 2 days |
| 47 | **OneDrive** | Productivity | ❌ | 2 days |
| 48 | **Airtable** | Productivity | ❌ | 2 days |
| 49 | **WooCommerce** | Commerce | ❌ | 2 days |
| 50 | **BigCommerce** | Commerce | ❌ | 2 days |
| 51 | **OpenAI** | AI | ⚠️ | 1 day |
| 52 | **Cohere** | AI | ❌ | 2 days |

---

## 📁 Implementation Checklist Per Connector

Each connector requires:

### 1. Base Connector Class
```
packages/connectors/src/{category}/{connector-id}.ts
```
- [ ] Authentication (OAuth 2.0 / API Key / Basic)
- [ ] Token refresh logic
- [ ] Rate limiting handling
- [ ] Error handling & retries
- [ ] Base API client methods

### 2. Sync Adapter
```
packages/connectors/src/sync-adapters.ts
```
- [ ] `sync{Connector}()` function
- [ ] Entity mapping functions (mapToSpineEntity)
- [ ] Pagination handling
- [ ] Cursor/next page support
- [ ] Delta sync (since parameter)

### 3. OAuth/API Key Handlers
```
services/tenants/src/index.ts
```
- [ ] Authorization URL builder
- [ ] Token exchange handler
- [ ] Token refresh scheduler
- [ ] Connection status tracking

### 4. Pipeline Integration
```
services/loader/src/index.ts
```
- [ ] `buildAdapterConfig()` case
- [ ] Entity type canonicalization
- [ ] Webhook handler (if applicable)

### 5. Tests
```
packages/connectors/src/{category}/{connector-id}.test.ts
```
- [ ] Unit tests for API client
- [ ] Sync adapter tests
- [ ] Error handling tests
- [ ] Mock data fixtures

---

## 🏗️ Implementation Template

### New Connector File Structure

```
packages/connectors/src/{category}/{connector-id}.ts
├── {Connector}Config interface
├── {Connector}Connector class
│   ├── authenticate()
│   ├── refreshToken()
│   ├── get{EntityType}s()
│   └── normalizeToSpine()
└── Helper functions

packages/connectors/src/sync-adapters.ts
├── map{Connector}{Entity}() functions
└── sync{Connector}() function

services/tenants/src/oauth-config.ts (add to AUTH_URLS, TOKEN_URLS)
```

### Quick Implementation Template

```typescript
// packages/connectors/src/crm/pipedrive.ts
export interface PipedriveConfig {
  accessToken: string;
  refreshToken?: string;
  baseUrl?: string;
}

export class PipedriveConnector {
  private config: PipedriveConfig;
  
  constructor(config: PipedriveConfig) {
    this.config = config;
  }
  
  async getDeals(limit = 100, cursor?: string): Promise<any> {
    // Implementation
  }
  
  async getContacts(limit = 100, cursor?: string): Promise<any> {
    // Implementation
  }
  
  async getOrganizations(limit = 100, cursor?: string): Promise<any> {
    // Implementation
  }
}
```

---

## 📈 Suggested Implementation Order

### Week 1: Core CRM + Support
1. Pipedrive (CRM - simpler API)
2. Zoho CRM (CRM - common request)
3. Help Scout (Support)
4. Front (Support)

### Week 2: Communication + Marketing
5. Microsoft Teams
6. Zoom (complete partial)
7. SendGrid (complete partial)
8. HubSpot Marketing

### Week 3: Finance + Analytics
9. Xero (complete partial)
10. Chargebee
11. Amplitude
12. Mixpanel (complete partial)

### Week 4: Engineering + Productivity
13. GitLab
14. Bitbucket
15. Dropbox
16. Airtable

### Week 5: Commerce + AI + Remaining
17. WooCommerce
18. BigCommerce
19. OpenAI (complete partial)
20. Remaining placeholders

---

## 🔗 Cross-Cutting Concerns

### OAuth Configuration
All OAuth connectors need:
- Client ID/Secret in environment
- Redirect URI configuration
- State validation
- PKCE support (if required)

### Entity Mapping Standards
Standard entity types across all connectors:
- `contact` - People/individuals
- `account` - Companies/organizations
- `deal` - Opportunities/sales
- `ticket` - Support/issues
- `activity` - Events/meetings
- `file` - Documents/assets

### Error Handling Patterns
- 401/403 → Trigger re-auth flow
- 429 → Exponential backoff
- 500+ → Retry with jitter
- Timeout → Mark as degraded

---

## 📝 Progress Tracking

Update this table as connectors are completed:

| Date | Connector | Status | PR |
|------|-----------|--------|-----|
| 2026-03-18 | - | Initial TODO created | - |
| | | | |

---

## 🎯 Success Criteria

A connector is "complete" when:
1. ✅ Real API calls working (not mocked)
2. ✅ Sync adapter returns normalized entities
3. ✅ OAuth/API key auth working end-to-end
4. ✅ Entities appear in Spine after sync
5. ✅ Tests passing (>80% coverage)
6. ✅ Documentation updated
7. ✅ Error handling tested

---

**Total Estimated Effort**: ~60-80 dev days for 35 remaining connectors  
**Parallelizable**: Yes (teams can work on different connectors)  
**Blockers**: None - each connector is independent
