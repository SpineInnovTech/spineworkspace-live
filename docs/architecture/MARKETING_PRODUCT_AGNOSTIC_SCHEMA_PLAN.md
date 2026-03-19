# Product-Agnostic Marketing Schema Plan

## Summary

Implement a **product-agnostic Marketing domain model** with two layers:

1. **Universal Marketing core** — works for any channel mix and tool stack  
2. **Product profile overlays** — add channel-specific, automation-specific, and analytics-specific entities and metrics without changing the core architecture

The runtime contract becomes:

`connector/webhook/MCP input -> resource-type + trait classifier -> product profile + adaptive schema resolution -> Loader 8-stage pipeline -> Normalizer canonical Marketing entities -> Spine truth -> Marketing section projections -> UI`

This keeps a consistent detail level across email, automation, ABM, growth, and analytics products while removing vendor-specific hardcoding. The same shell and projection model supports:

- Campaign / channel ops views  
- Audience / list / segment views  
- Growth and attribution views  
- Marketing ops and sync-health views  
- Any product base via profile overlays  

---

## Implementation Changes

### 1. Split the schema into a universal core + product overlays

Generalize marketing concepts into:

- **Universal core entities**
  - `account` (when used as marketing target or account-level context)
  - `audience` (list, segment, or cohort)
  - `contact` (when used as recipient or lead)
  - `campaign` (send, flow, or program)
  - `engagement` (open, click, event, or interaction)
  - `platform_health_metric` (sends, delivery, bounces, API health)
  - `interaction_event` (tracked event, conversion, or signal)
  - `generated_insight` (recommendation or AI-derived insight)
  - `task` (action, follow-up, or workflow step)
  - `external_integration` (connected system)
  - `sync_log` (connector sync and freshness)

- **Product overlay entities**
  - `channel_config` (channel-specific settings and capabilities)
  - `automation_flow` (journey, workflow, or sequence)
  - `attribution_touch` (touchpoint or attribution record)
  - `value_stream` (funnel stage or value stage)
  - `usage_dimension` (product usage or adoption metric)
  - `creative_asset` (template, creative, or variant)
  - overlay-specific link tables

Product-specific semantics (e.g. “email campaign” vs “push campaign” vs “ABM program”) are configurable through a **product profile**, not through the core schema. One product may define email/push/SMS overlays; another may define account-based plays, webinars, or community; the same structure supports them.

### 2. Add role lenses: Campaign/Channel Ops and Growth/Marketing Ops

Treat Campaign/Channel Ops and Growth/Marketing Ops as **two lenses over the same Spine-backed Marketing domain**, not separate data models.

- **Campaign/Channel Ops lens**
  - campaigns and sends
  - audiences and segments
  - channel performance (email, push, etc.)
  - creative and templates
  - automation flows and triggers
  - sync and connector health

- **Growth/Marketing Ops lens**
  - attribution and touchpoints
  - funnel and conversion
  - pipeline and revenue influence
  - cross-channel metrics
  - recommendations and next-best actions
  - integration and data quality

Both lenses read the same canonical entities; each page/section contract chooses emphasis and weighting.

### 3. Make product profiles first-class

Introduce a **Marketing product profile registry** that defines, for each product base:

- channel taxonomy (email, push, SMS, web, ads, etc.)
- campaign/flow taxonomy
- audience/segment taxonomy
- metric families (sends, opens, clicks, conversions, revenue)
- engagement and event types
- recommended connectors
- expected fields and derived sections

This profile is resolved together with:

- onboarding industry / department / role  
- tenant-grown schema  
- connected connectors (marketing, analytics, CRM)  
- resource-type and trait classification  

Resolved schema:

`universal core + role lens + product profile + tenant-grown observations`

The same Marketing shell then supports:

- Email / marketing automation (Mailchimp, SendGrid, Marketo, Braze, Customer.io)  
- ABM / account-based (HubSpot Marketing, Marketo)  
- Growth / analytics (Amplitude, Heap, GA, Mixpanel)  
- Multi-channel engagement (Braze, Segment-style)  
- Commerce / lifecycle (Shopify, Stripe signals)  

without re-architecting the UI or ingestion flow.

### 4. Keep connector mapping fact-based, not UI-based

Connectors bind only to **canonical Marketing fact families**, never to pages or widgets.

Define shared fact families:

- audiences / segments / lists  
- campaigns / sends / programs  
- engagements / opens / clicks / events  
- platform_health_metric / delivery / bounces  
- interaction_event / conversion / signal  
- attribution / touchpoints  
- automation_flow / journey / sequence  
- sync / connector health  
- product overlays (channel_config, value_stream, usage_dimension, creative_asset where profile allows)  

Use **per-field precedence** within each fact family.  
Use the classifier + product profile to decide which facts are relevant for the tenant’s product base and role lens.  
Loader and Normalizer prune everything outside the resolved schema.

### 5. Use the classifier and 8-stage pipeline as the enforcement layer

The existing resource-type / trait / adaptive-schema path is the core routing mechanism.

- **Classifier responsibility**
  - infer resource type / product family / role lens / domain (marketing)
  - identify likely canonical entity type (campaign, audience, engagement, etc.)
  - tag overlay types (channel_config, automation_flow, attribution_touch, value_stream, creative_asset, usage_dimension)

- **Loader responsibility**
  - resolve product profile + tenant adaptive schema before extraction
  - run bounded extraction for only schema-relevant facts
  - pass resolved entity and field constraints into the 8-stage path

- **Normalizer responsibility**
  - canonicalize into universal core or overlay entities
  - prune non-allowed fields
  - preserve lineage, proof, and source freshness
  - write only to Spine canonical entities

Extraction remains **schema-bound**: only Spine-needed data.

### 6. Make page/section projections the only UI contract

Generalize Marketing pages into **role-aware section contracts**.

Shared flagship pages:

- campaigns overview  
- campaign detail  
- audiences / segments  
- engagements / performance  
- automation / flows  
- attribution / funnel  
- platform health / delivery  
- sync / integrations  
- tasks / actions  
- AI insights  

For Growth/Marketing Ops–heavy tenants, the same pages adapt by emphasizing:

- attribution cards  
- funnel and conversion  
- pipeline influence  
- cross-channel metrics  
- next-best actions  

Each section returns:

- `status: ready | partial | empty`  
- `coverage`  
- `freshness`  
- `proof`  
- `actions`  
- `data`  

The UI keeps a stable shell. Section payloads and emphasis change by role lens, product profile, and connected capability depth.

---

## Interfaces and Types

Standardize these shared contracts:

- `ProductProfile` (Marketing variant: channels, campaign types, metric families, recommended connectors)
- `RoleLens` (`campaign_channel_ops | growth_marketing_ops`)
- `MarketingCanonicalEntityType`
- `MarketingFactFamily`
- `FieldBindingRule`
- `ResolvedMarketingSchema`
- `MarketingSectionId`
- `SectionContract<T>`
- `MarketingPageProjection`

`ResolvedMarketingSchema` includes:

- allowed entity types  
- allowed fields by entity  
- active role lens  
- active product profile  
- derived section availability  
- connector capability coverage  

---

## Test Plan

- **Product-agnostic routing:** the same core schema works for multiple Marketing product profiles (email automation, ABM, growth analytics) without code changes to the shell.  
- **Role lens behavior:** Campaign/Channel Ops and Growth/Marketing Ops projections differ correctly while using the same canonical entities.  
- **Connector precedence:** Marketing connectors (hubspot-marketing, mailchimp, sendgrid, braze, marketo, customer-io), analytics (amplitude, heap, google-analytics, mixpanel), and CRM/support resolve correctly per fact family and field.  
- **Schema gate:** non-profile / non-schema fields are dropped before Spine write.  
- **Projection fidelity:** flagship Marketing pages remain useful with `ready | partial | empty` states.  
- **Partial coverage:** a tenant with only email + analytics gets useful campaign and engagement views; a tenant with only analytics gets useful growth/attribution views.  
- **Proof and freshness:** each section carries source proof and recency.  
- **Overlay safety:** product-specific overlays (e.g. automation_flow, attribution_touch) do not leak into tenants whose product profile does not include them.  

---

## Assumptions and Defaults

- A reference “rich” Marketing schema (campaigns, audiences, engagements, metrics, flows) is the **richness benchmark**, not a literal one-shot SQL migration.  
- The system implements a **generic Marketing architecture** for any channel mix and product base.  
- Product-specific concepts (channels, flows, attribution, creatives) are handled through **product profile overlays**, not hardcoded domain tables.  
- The UI reads **section projections only**.  
- The current adaptive schema + classifier + Loader + 8-stage Normalizer path remains the foundation and is extended for Marketing rather than replaced.  
