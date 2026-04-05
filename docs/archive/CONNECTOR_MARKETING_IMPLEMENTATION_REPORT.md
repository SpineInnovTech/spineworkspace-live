# Marketing Connector Set — Implementation Report

**Agent:** Cursor Composer  
**Date:** March 18, 2026  
**Scope:** packages/connectors/src/marketing/*, analytics/heap.ts, analytics/amplitude.ts, productivity/airtable.ts

---

## Connectors Completed

| # | Connector | Status | Auth | Creamy | Delayed Full | Delta |
|---|-----------|--------|------|--------|--------------|-------|
| 1 | hubspot-marketing | Done | OAuth | Yes | Yes | Yes (cursor) |
| 2 | mailchimp | Done | OAuth/API key | Yes | Yes | Yes (since_send_time) |
| 3 | sendgrid | Done | API key | Yes | Yes | Yes (stats date range) |
| 4 | braze | Done | API key | Yes | Yes | Yes (page cursor) |
| 5 | marketo | Done | OAuth | Yes | Yes | Yes (nextPageToken) |
| 6 | customer-io | Done | API key | Yes | Yes | Yes |
| 7 | heap | Done | API key | Yes | Yes | N/A (project-level) |
| 8 | airtable | Done | OAuth | Yes | Yes | Yes |
| 9 | amplitude | Done | API key | Yes | Yes | Yes (since/date range) |

---

## Files Changed

### New Files

- `packages/connectors/src/marketing/hubspot-marketing.ts`
- `packages/connectors/src/marketing/sendgrid.ts`
- `packages/connectors/src/marketing/braze.ts`
- `packages/connectors/src/marketing/marketo.ts`
- `packages/connectors/src/marketing/customer-io.ts`
- `packages/connectors/src/analytics/heap.ts`
- `packages/connectors/src/analytics/amplitude.ts`
- `packages/connectors/src/productivity/airtable.ts`

### Modified Files

- `packages/connectors/src/marketing/mailchimp.ts` — Enhanced with getMetadata, getCampaigns, OAuth/API key support
- `packages/connectors/src/sync-adapters.ts` — Added syncHubSpotMarketing, syncSendGrid, syncBraze, syncMarketo, syncCustomerIO, syncHeap, syncAmplitude, syncAirtable; updated syncMailchimp
- `packages/connectors/src/catalog.ts` — Switched imports from placeholders to real connectors
- `packages/connectors/src/placeholders.ts` — Removed HubSpotMarketingConnector, SendGridConnector, BrazeConnector, MarketoConnector, CustomerIOConnector, AmplitudeConnector, HeapConnector, AirtableConnector
- `packages/connectors/src/index.ts` — Added exports for new connectors
- `packages/connectors/src/crm/zoho-crm.ts` — Fixed dataVelocity type (medium → high)
- `packages/connectors/src/support/helpscout.ts` — Fixed dataVelocity type, refreshAccessToken return type

---

## Blockers

None. All connectors build successfully.

---

## Exact Shared-File Changes Needed From Coordinator

### 1. `services/loader/src/index.ts` — `buildAdapterConfig`

Add cases for the new connectors so config is built correctly from tenant row:

```typescript
case "hubspot-marketing":
  return commonConfig;

case "mailchimp":
  return {
    ...commonConfig,
    dataCenter: pickFirstString(metadata["dataCenter"], metadata["data_center"], oauthContext["api_endpoint"]?.match(/https:\/\/([^.]+)\.api\.mailchimp\.com/)?.[1]) || "us1",
    apiKey: accessToken, // or use accessToken for OAuth Bearer
  };

case "sendgrid":
  return { ...commonConfig, apiKey: accessToken };

case "braze":
  return {
    ...commonConfig,
    apiKey: accessToken,
    restEndpoint: pickFirstString(metadata["restEndpoint"], metadata["rest_endpoint"]) || "https://rest.iad-01.braze.com",
  };

case "marketo":
  return {
    ...commonConfig,
    restEndpoint: pickFirstString(metadata["restEndpoint"], metadata["instance_url"], oauthContext["rest_endpoint"]),
  };

case "customer-io":
  return {
    ...commonConfig,
    siteId: pickFirstString(metadata["siteId"], metadata["site_id"], providerWorkspaceId),
    apiKey: accessToken,
  };

case "heap":
  return {
    ...commonConfig,
    appId: pickFirstString(metadata["appId"], metadata["app_id"], providerWorkspaceId),
    apiKey: accessToken,
  };

case "amplitude":
  return {
    ...commonConfig,
    apiKey: accessToken,
    secretKey: pickFirstString(metadata["secretKey"], metadata["secret_key"]),
    serverRegion: (metadata["serverRegion"] || metadata["server_region"] || "US") as "US" | "EU",
  };

case "airtable":
  return commonConfig;
```

### 2. `services/loader/src/index.ts` — `getCanonicalEntityType`

Add aliases for marketing/analytics connectors (optional, improves entity type resolution):

```typescript
"hubspot-marketing": { campaigns: "campaign" },
"mailchimp": { lists: "audience", campaigns: "campaign" },
"sendgrid": { campaigns: "campaign" },
"braze": { campaigns: "campaign" },
"marketo": { campaigns: "campaign" },
"customer-io": { campaigns: "campaign" },
"heap": { projects: "platform_health_metric" },
"amplitude": { events: "interaction_event" },
"airtable": { bases: "file" },
```

### 3. `services/tenants` — OAuth / Auth URLs

Ensure AUTH_URLS and TOKEN_ENDPOINTS include:

- hubspot-marketing (can reuse HubSpot OAuth with marketing scopes)
- mailchimp
- marketo
- airtable

API-key connectors (sendgrid, braze, customer-io, heap, amplitude) do not need OAuth wiring; credentials are stored in connector metadata or access_token field.

---

## Verification Checklist (Per Connector)

| Check | hubspot-marketing | mailchimp | sendgrid | braze | marketo | customer-io | heap | airtable | amplitude |
|-------|-------------------|-----------|----------|-------|---------|-------------|------|----------|-----------|
| Real auth works | OAuth | OAuth/API key | API key | API key | OAuth | API key | API key | OAuth | API key |
| Tenant-bound state | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Creamy hydration | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Delayed full | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| Delta behavior | cursor | since_send_time | date range | page | nextPageToken | offset | N/A | bases | date range |
| Schema-shaped data | campaign | audience, campaign | campaign, metric | campaign | campaign | campaign | metric | file | interaction_event |

---

## Connector Config Mapping (Tenant Row → Adapter)

Connectors accept `accessToken` from commonConfig (loader default). Provider-specific fields come from `metadata`:

- **Mailchimp:** dataCenter (metadata.dataCenter or "us1")
- **Braze:** restEndpoint (metadata.restEndpoint)
- **Marketo:** restEndpoint (metadata.instance_url)
- **Customer.io:** siteId (metadata.siteId or provider_workspace_id)
- **Heap:** appId (metadata.appId or provider_workspace_id)
- **Amplitude:** secretKey (metadata.secretKey), serverRegion (metadata.serverRegion)
