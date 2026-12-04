# Connector catalog curation (2026-11-25)

Curated inventory for the Connector Marketplace and MCP Marketplace (ADR-2026-11-25-02). Data: `config/connectors/catalog-curation.json`. It is the input to `packages/connectors` after vetting, not a second catalog. **Nothing is connected**; every listing starts as Not connected.

- Connectors: **191** in 25 categories; already in the catalog: 60; to review: 131.
- Available through Composio (exact match in the live toolkit list of 2026-11-15T02:51:56.963Z): **107** (58 one-click managed, 49 with the user's own key).
- Live read today: Google Drive, Google Calendar.
- MCP servers: 15 (11 from the registry report, 4 data servers from the Claude account), linked to their connectors where both exist.
- AI hosts: 9, listed in Connected AI Hosts, not the marketplace.
- Internal engineering tools (not for customers): Neon, CircleCI, Cloudflare, Infisical, Netlify, v0, Lovable, Hugging Face, Resend, AgentMail, Composio.
- Excluded: Vercel (not a deployment target (ADR-2026-11-25-01)), Descope (One Auth is Neon Auth; no Descope), Clerk (conflicts with One Auth on Neon Auth (PR #847 open)).
- Model providers in `catalog.ts` (openai, anthropic, cohere, perplexity, kimi) belong to the model gateway and should move out of the connector catalog.
- Claude plugins are not listed; useful skills are rebuilt as Spine skills on Spine capabilities.

## Connectors by category

| Category | Domains | Connectors (★ already in catalog · ⓒ Composio managed · ⓚ Composio with own key · ◉ live read) |
| --- | --- | --- |
| CRM | sales, revops, account-success | Salesforce ★ ⓒ, HubSpot ★ ⓒ, Pipedrive ★ ⓚ, Zoho CRM ★, Freshsales ★ ⓚ, Close ★ ⓚ, Microsoft Dynamics 365 ⓒ, Attio ⓒ, Copper ⓚ, LeadSquared |
| Sales engagement and prospecting | sales | Apollo.io ⓚ, Outreach, Salesloft, ZoomInfo, Lusha ⓚ, Crunchbase ⓚ, Clay ⓚ, LinkedIn Sales Navigator, Cognism, Lemlist ⓚ |
| Conversation intelligence | sales, account-success | Gong ⓒ, Fireflies.ai ⓚ, Otter.ai, Fathom ⓒ |
| Scheduling | sales, account-success, founder-business-ops | Calendly ★ ⓒ, Cal.com, Chili Piper |
| Proposals and e-signature | sales, legal-compliance | DocuSign, PandaDoc ⓚ, Dropbox Sign ⓚ, Zoho Sign |
| Revenue intelligence | revops | Clari |
| Marketing automation and email | marketing | HubSpot Marketing Hub ★, Adobe Marketo Engage ★, Mailchimp ★ ⓒ, Klaviyo ⓚ, Brevo ⓚ, ActiveCampaign ⓚ, Customer.io ★ ⓚ, Braze ★ ⓚ, SendGrid ★ ⓚ, Iterable ⓚ, MoEngage, WebEngage |
| Advertising | marketing | Google Ads ⓒ, Meta Ads ⓚ, LinkedIn Ads, Microsoft Advertising, TikTok Ads ⓒ |
| SEO and market intelligence | marketing, content | Google Search Console ⓒ, Semrush ⓚ, Ahrefs ⓚ, Similarweb, Supermetrics |
| Social media | marketing, content | Hootsuite, Buffer, Sprout Social, LinkedIn Pages, YouTube ⓒ, Instagram ⓒ, X |
| Content, CMS and design | content, marketing | WordPress, Webflow ⓚ, Contentful ⓒ, Sanity ⓚ, Strapi, Ghost, Canva ⓒ, Figma ⓒ |
| Forms and surveys | marketing, account-success | Typeform ⓒ, Google Forms, SurveyMonkey ⓚ, Jotform ⓚ |
| Web and product analytics | marketing, product-engineering | Google Analytics ★ ⓒ, Amplitude ★ ⓚ, Mixpanel ★ ⓚ, Heap ★, PostHog ⓚ, Pendo, Hotjar, Segment ★ ⓚ |
| Customer success | account-success, technical-account-success | Gainsight, ChurnZero, Totango, Vitally, Planhat |
| Customer support | support, technical-account-success | Zendesk ★ ⓒ, Freshdesk ★ ⓚ, Intercom ★ ⓒ, Help Scout ★, Front ★ ⓚ, Kustomer ★, Jira Service Management, ServiceNow ⓚ, Gorgias ⓒ |
| Communication | founder-business-ops | Gmail ★ ⓒ, Outlook ★ ⓒ, Microsoft 365, Slack ★ ⓒ, Microsoft Teams ★ ⓒ, Zoom ★ ⓒ, Google Meet ⓒ, Twilio ★, WhatsApp Business ★, Discord ★ ⓒ |
| Files and knowledge | founder-business-ops, content | Google Drive ★ ⓒ ◉, Google Sheets ★ ⓒ, Google Docs ⓒ, Notion ★ ⓒ, Confluence ⓒ, SharePoint ⓒ, OneDrive ★ ⓒ, Dropbox ★ ⓒ, Box ⓒ, Egnyte, Coda ⓚ, Guru, Airtable ★ ⓒ |
| Calendar | founder-business-ops | Google Calendar ★ ⓒ ◉, Outlook Calendar |
| Work management | services, product-engineering, founder-business-ops | Asana ⓒ, Monday.com ⓒ, ClickUp ⓒ, Smartsheet ⓚ, Trello ⓒ, Wrike ⓒ, Basecamp ⓒ, Harvest ⓒ, Toggl Track ⓚ |
| Engineering and delivery | product-engineering | Jira ★ ⓒ, Linear ★ ⓒ, GitHub ★ ⓒ, GitLab ★ ⓒ, Bitbucket ★ ⓒ, Sentry ⓒ, PagerDuty ⓒ, Datadog ⓚ |
| Finance and billing | finance | Stripe ★ ⓒ, Razorpay ★ ⓚ, Cashfree Payments, PayPal, Tally ★, QuickBooks ★ ⓒ, Xero ★, NetSuite, Zoho Books ⓒ, FreshBooks ★ ⓒ, Chargebee ★, Paddle ★, Recurly ⓚ, Brex ⓚ, Ramp, Expensify, BILL, Vyapar ★, Khatabook ★ |
| People and recruiting | human-resources | BambooHR ⓚ, Workday, Gusto, Rippling ⓚ, Deel, Darwinbox, Keka, Zoho People, Personio, HiBob ⓚ, Greenhouse ⓒ, Lever ⓚ, Ashby ⓚ |
| Legal and compliance | legal-compliance | Ironclad, Vanta, Drata, OneTrust |
| Data and BI | founder-business-ops, revops | PostgreSQL, MySQL, Snowflake, BigQuery, Databricks ⓚ, Amazon Redshift, Metabase ★ ⓚ, Looker, Power BI, Tableau ★ ⓚ, Hex ⓚ, Fivetran, Coupler.io, CData Connect AI |
| Commerce and logistics | founder-business-ops | Shopify ★, WooCommerce ★, BigCommerce ★, Shiprocket ★ |

## Vetting before an entry goes live

1. Official API or MCP server, and who maintains it.
2. Sign-in method (OAuth, API key) and the scopes it needs; read and write separated.
3. Data residency and retention, and whether customer data leaves the region.
4. The capability ids it would bind (`crm.account.read`, not a server name).
5. A live read in a test workspace before the entry shows anything but Not connected.
