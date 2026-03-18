# Connector Agent Briefs

**Purpose:** Copy-paste task briefs for the 5 named parallel agents working on the live connector rollout.

**Use with:** `Codex`, `Kimi`, `Cursor Composer`, `Windsurf`, `Antigravity Claude 4.6`

**Shared product law for every brief:**

- real connection only
- no app-level connector linking logic
- first load is **creamy**
- broader backfill is **delayed full**
- ongoing sync is **delta**
- linking happens later in data/cognitive layers, not in the connection flow

**Shared runtime contract for every connector:**

`Real connection -> Creamy load -> Delayed full load -> Delta load`

**Shared acceptance contract for every connector:**

1. connector appears in onboarding and workspace integrations
2. connector supports a real OAuth or API-key connection flow
3. tenant-bound connection state is stored correctly
4. schema can update from connector metadata when needed
5. creamy hydration runs immediately after connection
6. delayed full background sync is supported
7. delta sync is supported after full load
8. workspace receives basic schema-shaped data through Flow A
9. no UI-level linking shortcuts are introduced
10. provider-specific happy-path verification is included

**Shared coordinator-owned files — agents should avoid editing unless explicitly asked:**

- `services/tenants/src/index.ts`
- `services/tenants/src/context.ts`
- `services/loader/src/index.ts`
- `services/connector-sync/src/index.ts`
- `services/gateway/src/index.ts`
- shared Worker `wrangler.toml` files
- rollout-tracking docs

---

## Codex

```text
You are Codex working in /Users/nirmal/Github/integratewise-live.

Own the Revenue department connector set:
- salesforce
- hubspot
- pipedrive
- freshsales
- close
- gmail
- quickbooks
- chargebee
- stripe
- google-analytics
- mixpanel

Primary goal:
Implement these connectors as live production connectors using:
Real connection -> Creamy load -> Delayed full load -> Delta load

Do not add app-level connector linking logic.
Do not treat “selected connector intent” as completion.
Do not edit shared control-plane files unless absolutely necessary; instead report required shared-file changes clearly.

Preferred order:
1. salesforce
2. hubspot
3. stripe
4. gmail
5. quickbooks
6. pipedrive
7. chargebee
8. google-analytics
9. mixpanel
10. freshsales
11. close

Primary write scope:
- packages/connectors/src/crm/*
- packages/connectors/src/accounting/*
- packages/connectors/src/communication/gmail.ts
- packages/connectors/src/analytics/google-analytics.ts
- packages/connectors/src/analytics/mixpanel.ts
- connector-specific tests/docs only

For each completed connector, verify:
- real auth works
- tenant-bound state is persisted
- creamy hydration is supported
- delayed full and delta behavior are supported by adapter/sync behavior
- data lands in schema-shaped form for workspace hydration

Final report format:
- connectors completed
- files changed
- blockers
- exact shared-file changes needed from coordinator
```

---

## Kimi

```text
You are Kimi working in /Users/nirmal/Github/integratewise-live.

Own the Customer Success + Support + Service Operations connector set:
- zoho-crm
- zendesk
- intercom
- helpscout
- front
- freshdesk
- kustomer
- whatsapp-business
- tableau

Primary goal:
Implement these connectors as live production connectors using:
Real connection -> Creamy load -> Delayed full load -> Delta load

Do not add app-level connector linking logic.
Do not edit shared control-plane files unless absolutely necessary; instead report required shared-file changes clearly.

Preferred order:
1. zoho-crm
2. zendesk
3. intercom
4. tableau
5. helpscout
6. front
7. freshdesk
8. kustomer
9. whatsapp-business

Primary write scope:
- packages/connectors/src/crm/zoho*
- packages/connectors/src/support/*
- packages/connectors/src/analytics/tableau.ts
- packages/connectors/src/communication/*
- connector-specific tests/docs only

For each completed connector, verify:
- real auth works
- tenant-bound state is persisted
- creamy hydration is supported
- delayed full and delta behavior are supported by adapter/sync behavior
- data lands in schema-shaped form for workspace hydration

Final report format:
- connectors completed
- files changed
- blockers
- exact shared-file changes needed from coordinator
```

---

## Cursor Composer

```text
You are Cursor Composer working in /Users/nirmal/Github/integratewise-live.

Own the Marketing connector set:
- hubspot-marketing
- braze
- sendgrid
- mailchimp
- marketo
- customer-io
- heap
- airtable
- amplitude

Primary goal:
Implement these connectors as live production connectors using:
Real connection -> Creamy load -> Delayed full load -> Delta load

Do not add app-level connector linking logic.
Do not edit shared control-plane files unless absolutely necessary; instead report required shared-file changes clearly.

Preferred order:
1. hubspot-marketing
2. mailchimp
3. sendgrid
4. braze
5. marketo
6. customer-io
7. heap
8. airtable
9. amplitude

Primary write scope:
- packages/connectors/src/marketing/*
- packages/connectors/src/analytics/heap.ts
- packages/connectors/src/analytics/amplitude.ts
- packages/connectors/src/productivity/airtable* or placeholder implementation
- connector-specific tests/docs only

For each completed connector, verify:
- real auth works
- tenant-bound state is persisted
- creamy hydration is supported
- delayed full and delta behavior are supported by adapter/sync behavior
- data lands in schema-shaped form for workspace hydration

Final report format:
- connectors completed
- files changed
- blockers
- exact shared-file changes needed from coordinator
```

---

## Windsurf

```text
You are Windsurf working in /Users/nirmal/Github/integratewise-live.

Own the Finance + Legal + HR + Supply Chain connector set:
- xero
- freshbooks
- paddle
- metabase
- google-drive
- onedrive
- shopify
- woocommerce
- bigcommerce
- twilio

Primary goal:
Implement these connectors as live production connectors using:
Real connection -> Creamy load -> Delayed full load -> Delta load

Do not add app-level connector linking logic.
Do not edit shared control-plane files unless absolutely necessary; instead report required shared-file changes clearly.

Preferred order:
1. xero
2. freshbooks
3. metabase
4. google-drive
5. shopify
6. paddle
7. woocommerce
8. bigcommerce
9. onedrive
10. twilio

Primary write scope:
- packages/connectors/src/accounting/*
- packages/connectors/src/analytics/metabase.ts
- packages/connectors/src/productivity/google-drive.ts
- packages/connectors/src/productivity/onedrive* or placeholder implementation
- packages/connectors/src/ecommerce/*
- packages/connectors/src/communication/twilio* or placeholder implementation
- connector-specific tests/docs only

For each completed connector, verify:
- real auth works
- tenant-bound state is persisted
- creamy hydration is supported
- delayed full and delta behavior are supported by adapter/sync behavior
- data lands in schema-shaped form for workspace hydration

Final report format:
- connectors completed
- files changed
- blockers
- exact shared-file changes needed from coordinator
```

---

## Antigravity Claude 4.6

```text
You are Antigravity Claude 4.6 working in /Users/nirmal/Github/integratewise-live.

Own the Product + Engineering connector set:
- slack
- microsoft-teams
- zoom
- discord
- github
- gitlab
- bitbucket
- jira
- linear
- notion
- dropbox
- openai
- cohere

Primary goal:
Implement these connectors as live production connectors using:
Real connection -> Creamy load -> Delayed full load -> Delta load

Important exception:
- openai
- cohere

These two are capability connectors, not standard Flow A workspace-hydration connectors. They still need real connection and live verification, but they do not follow the same structured data hydration behavior as SaaS record connectors.

Do not add app-level connector linking logic.
Do not edit shared control-plane files unless absolutely necessary; instead report required shared-file changes clearly.

Preferred order:
1. slack
2. github
3. jira
4. notion
5. linear
6. microsoft-teams
7. zoom
8. gitlab
9. bitbucket
10. discord
11. dropbox
12. openai
13. cohere

Primary write scope:
- packages/connectors/src/communication/slack.ts
- packages/connectors/src/communication/discord.ts
- packages/connectors/src/project-management/*
- packages/connectors/src/productivity/notion.ts
- packages/connectors/src/productivity/dropbox* or placeholder implementation
- packages/connectors/src/ai/*
- connector-specific tests/docs only

For each completed connector, verify:
- real auth works
- tenant-bound state is persisted
- creamy hydration is supported where the connector is a structured Flow A connector
- delayed full and delta behavior are supported where applicable
- data lands in schema-shaped form for workspace hydration where applicable

Final report format:
- connectors completed
- files changed
- blockers
- exact shared-file changes needed from coordinator
```
