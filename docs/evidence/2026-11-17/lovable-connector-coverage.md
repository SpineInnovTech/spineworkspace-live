# Lovable connector list against the Spine Platform catalog (2026-11-17)

The founder asked for every connector in Lovable's catalog to be available to SpineWorkspace.
Under ADR-2026-11-16-01 and ADR-2026-11-15-01, connector bindings belong to the Platform's
Integration Manager, so availability is measured against the Platform catalog, not a Lovable
project.

Sources on `main` at `2f9f1f1fd`: `packages/connectors/src/composio-toolkits.ts` (1,482 provisioned
Composio toolkits, generated 2026-11-15), `packages/connectors/src/catalog.ts` (65 native
connectors) and `config/providers/composio-provisioning.json` (all 1,742 Composio toolkits with
their auth tier). Read-only; nothing was provisioned or registered.

## Release state

The Composio connect routes (`services/connector/src/routes/composio-managed.ts`), the generated
catalog and the Integration Manager screens that read it were added on 2026-11-15. Production was
last deployed on 2026-11-10, so none of the Composio connectors below are available to customers
until release #827 is deployed. The Composio auth configs themselves were applied to the live
Composio project on 2026-11-15.

## Coverage: 95 of 137 already in the catalog

| Category               | In catalog | Not in catalog                                                              |
| ---------------------- | ---------- | --------------------------------------------------------------------------- |
| Agent-context MCP apps | 19 / 26    | Granola, Wispr Flow, Excalidraw, Siteimprove, Supermetrics, n8n, Confidence |
| Cloud & infrastructure | 1 / 7      | AWS, Amazon S3, Athena, Azure, Microsoft Entra, Google Cloud Platform       |
| Data & warehousing     | 5 / 9      | MotherDuck, Redshift, Db2, Oracle                                           |
| BI & semantic layers   | 4 / 9      | Looker, Power BI, Qlik, Cube, GoodData                                      |
| Developer tools        | 3 / 5      | Retool, Inngest                                                             |
| CRM & sales            | 7 / 8      | Attention                                                                   |
| Productivity suites    | 14 / 14    |                                                                             |
| Messaging              | 6 / 7      | GatewayAPI                                                                  |
| Email & marketing      | 7 / 9      | Mailgun, Mailjet                                                            |
| Payments & accounting  | 8 / 13     | PayPal, Mollie, Ramp, Wave, Fortnox                                         |
| CMS & ecommerce        | 4 / 7      | WordPress, PrestaShop, Lightspeed                                           |
| AI, voice & scraping   | 8 / 9      | LlamaParse                                                                  |
| People, security & ops | 9 / 14     | Deel, Scrive, Aikido, Wiz, Google Business Profile                          |

BigQuery (`googlebigquery`), PowerPoint (`microsoft_powerpoint`), dbt (`dbt_cloud`) and Lexware
(`lexoffice`) are present under other names. Stripe, Paddle and Shopify are present as data
connectors.

## The 42 not in the catalog

- **In Composio, needs a Spine-owned developer credential (12).** Composio offers them only with
  our own OAuth app or API registration: Azure (activity log only), Microsoft Entra ID, MotherDuck,
  Power BI, PayPal, Ramp, WordPress.com, Lightspeed, Deel, Google Business Profile, Granola and
  Wispr Flow. Each needs an app registered with the vendor, then a provisioning run.
- **In Composio, no authentication (1).** Excalidraw MCP. The generated catalog includes managed
  and user-credential toolkits only.
- **Not in Composio (29).** AWS, Amazon S3, Athena, Google Cloud Platform, Redshift, Db2, Oracle,
  Looker, Qlik, Cube, GoodData, Retool, Inngest, Attention, GatewayAPI, Mailgun, Mailjet, Mollie,
  Wave, Fortnox, PrestaShop, LlamaParse, Scrive, Aikido, Wiz, Siteimprove, Supermetrics, n8n and
  Confidence. Each needs a native connector in `packages/connectors` or, where the vendor publishes
  a remote MCP server, a tenant registration through `POST /api/v1/integrations/mcp/servers` with
  the vendor's real URL.

## Items that conflict with Platform authority

- **Lovable Cloud** (database, storage, functions, auth): a second identity and business store.
  ADR-2026-11-16-01 forbids it for Workbenches.
- **Lovable AI**: a second model gateway. ADR-2026-11-16-05 makes the Spine AI Model Control Plane
  the only one.
- **Stripe or Paddle as the app's billing**: Spine Billing owns plans and subscriptions, Razorpay
  first (ADR-2026-11-16-03 as amended). As customer data connectors they are already in the catalog.
- **Workspace app MCPs** (Platform Spine, Spine Capability Marketplace, Spine Network Bridge,
  Archive To App Bridge, Business Intelligence): Lovable apps with their own Supabase authorization.
  Registering them as tenant MCP servers would route Platform context through second authorities,
  and their names overlap Platform services (Spine Network MCP, marketplace). Their tools and
  authorization need an inventory before any registration.

Lovable's agent-context MCP connectors (Notion, Linear, Figma and others) can be enabled inside
Lovable for its build agent. That is development tooling, holds no customer bindings and creates no
Platform availability.
