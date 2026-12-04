"""Curated connector inventory (ADR-2026-11-25-02). Input to packages/connectors after vetting; not a second catalog.

Composio availability is taken only from an exact normalized match in packages/connectors/src/composio-toolkits.ts
(generated from the live Composio project). Nothing is marked connected.
"""
import json
import re
import sys

repo = sys.argv[1]
src = open(f"{repo}/packages/connectors/src/composio-toolkits.ts").read()
generated_at = re.search(r'COMPOSIO_TOOLKITS_GENERATED_AT = "([^"]+)"', src).group(1)
toolkits = [json.loads(m) for m in re.findall(r'^\s*(\{"slug":.*\}),?\s*$', src, re.M)]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
ck = {}
for t in toolkits:
    ck.setdefault(norm(t["slug"]), t)
    ck.setdefault(norm(t["name"]), t)
catalog_ids = set(re.findall(r'id: ?"([a-z0-9_-]+)"', open(f"{repo}/packages/connectors/src/catalog.ts").read()))

CLAUDE = {"hubspot", "gmail", "google-drive", "google-calendar", "microsoft-365", "notion", "linear", "clickup", "box", "canva", "apollo",
          "webflow", "coda", "shopify", "quickbooks", "airtable", "hex", "figma", "intercom", "datadog", "pagerduty", "guru", "bigquery",
          "egnyte", "asana", "jira", "confluence", "amplitude", "pendo", "calendly", "close", "crunchbase", "fireflies", "gong", "lusha",
          "otter", "outreach", "salesforce", "similarweb", "zoominfo", "ahrefs", "klaviyo", "supermetrics", "coupler", "cdata"}
REPORTED = {"hubspot", "salesforce", "pipedrive", "gmail", "outlook", "slack", "microsoft-teams", "whatsapp-business", "google-drive", "notion",
            "sharepoint", "confluence", "google-calendar", "outlook-calendar", "zendesk", "stripe", "razorpay", "tally", "jira", "github",
            "linear", "airtable", "postgresql", "mysql", "asana", "intercom", "shopify", "quickbooks", "xero", "dropbox", "zoom", "calendly",
            "mailchimp", "discord", "figma", "monday", "clickup", "freshdesk"}
LIVE_READ = {"google-drive", "google-calendar"}

# (category, departments, domains, [(id, name, composio_name_override?)...])
GROUPS = [
 ("CRM", ["Sales", "RevOps", "Customer Success"], ["sales", "revops", "account-success"],
  [("salesforce", "Salesforce"), ("hubspot", "HubSpot"), ("pipedrive", "Pipedrive"), ("zoho-crm", "Zoho CRM"), ("freshsales", "Freshsales"),
   ("close", "Close"), ("dynamics-365", "Microsoft Dynamics 365"), ("attio", "Attio"), ("copper", "Copper"), ("leadsquared", "LeadSquared")]),
 ("Sales engagement and prospecting", ["Sales"], ["sales"],
  [("apollo", "Apollo.io"), ("outreach", "Outreach"), ("salesloft", "Salesloft"), ("zoominfo", "ZoomInfo"), ("lusha", "Lusha"),
   ("crunchbase", "Crunchbase"), ("clay", "Clay"), ("linkedin-sales-navigator", "LinkedIn Sales Navigator"), ("cognism", "Cognism"), ("lemlist", "Lemlist")]),
 ("Conversation intelligence", ["Sales", "Customer Success"], ["sales", "account-success"],
  [("gong", "Gong"), ("fireflies", "Fireflies.ai"), ("otter", "Otter.ai"), ("fathom", "Fathom")]),
 ("Scheduling", ["Sales", "Customer Success"], ["sales", "account-success", "founder-business-ops"],
  [("calendly", "Calendly"), ("cal-com", "Cal.com"), ("chili-piper", "Chili Piper")]),
 ("Proposals and e-signature", ["Sales", "Legal"], ["sales", "legal-compliance"],
  [("docusign", "DocuSign"), ("pandadoc", "PandaDoc"), ("dropbox-sign", "Dropbox Sign"), ("zoho-sign", "Zoho Sign")]),
 ("Revenue intelligence", ["RevOps"], ["revops"], [("clari", "Clari")]),
 ("Marketing automation and email", ["Marketing"], ["marketing"],
  [("hubspot-marketing", "HubSpot Marketing Hub"), ("marketo", "Adobe Marketo Engage"), ("mailchimp", "Mailchimp"), ("klaviyo", "Klaviyo"),
   ("brevo", "Brevo"), ("activecampaign", "ActiveCampaign"), ("customer-io", "Customer.io"), ("braze", "Braze"), ("sendgrid", "SendGrid"),
   ("iterable", "Iterable"), ("moengage", "MoEngage"), ("webengage", "WebEngage")]),
 ("Advertising", ["Marketing"], ["marketing"],
  [("google-ads", "Google Ads"), ("meta-ads", "Meta Ads"), ("linkedin-ads", "LinkedIn Ads"), ("microsoft-ads", "Microsoft Advertising"), ("tiktok-ads", "TikTok Ads")]),
 ("SEO and market intelligence", ["Marketing"], ["marketing", "content"],
  [("google-search-console", "Google Search Console"), ("semrush", "Semrush"), ("ahrefs", "Ahrefs"), ("similarweb", "Similarweb"), ("supermetrics", "Supermetrics")]),
 ("Social media", ["Marketing"], ["marketing", "content"],
  [("hootsuite", "Hootsuite"), ("buffer", "Buffer"), ("sprout-social", "Sprout Social"), ("linkedin-pages", "LinkedIn Pages"), ("youtube", "YouTube"),
   ("instagram", "Instagram"), ("x", "X")]),
 ("Content, CMS and design", ["Marketing"], ["content", "marketing"],
  [("wordpress", "WordPress"), ("webflow", "Webflow"), ("contentful", "Contentful"), ("sanity", "Sanity"), ("strapi", "Strapi"), ("ghost", "Ghost"),
   ("canva", "Canva"), ("figma", "Figma")]),
 ("Forms and surveys", ["Marketing", "Customer Success"], ["marketing", "account-success"],
  [("typeform", "Typeform"), ("google-forms", "Google Forms"), ("surveymonkey", "SurveyMonkey"), ("jotform", "Jotform")]),
 ("Web and product analytics", ["Marketing", "Product"], ["marketing", "product-engineering"],
  [("google-analytics", "Google Analytics"), ("amplitude", "Amplitude"), ("mixpanel", "Mixpanel"), ("heap", "Heap"), ("posthog", "PostHog"),
   ("pendo", "Pendo"), ("hotjar", "Hotjar"), ("segment", "Segment")]),
 ("Customer success", ["Customer Success"], ["account-success", "technical-account-success"],
  [("gainsight", "Gainsight"), ("churnzero", "ChurnZero"), ("totango", "Totango"), ("vitally", "Vitally"), ("planhat", "Planhat")]),
 ("Customer support", ["Support"], ["support", "technical-account-success"],
  [("zendesk", "Zendesk"), ("freshdesk", "Freshdesk"), ("intercom", "Intercom"), ("helpscout", "Help Scout"), ("front", "Front"), ("kustomer", "Kustomer"),
   ("jira-service-management", "Jira Service Management"), ("servicenow", "ServiceNow"), ("gorgias", "Gorgias")]),
 ("Communication", ["Sales", "Marketing", "Customer Success", "Support"], ["founder-business-ops"],
  [("gmail", "Gmail"), ("outlook", "Outlook"), ("microsoft-365", "Microsoft 365"), ("slack", "Slack"), ("microsoft-teams", "Microsoft Teams"), ("zoom", "Zoom"),
   ("google-meet", "Google Meet"), ("twilio", "Twilio"), ("whatsapp-business", "WhatsApp Business"), ("discord", "Discord")]),
 ("Files and knowledge", ["Service Operations", "Product"], ["founder-business-ops", "content"],
  [("google-drive", "Google Drive"), ("google-sheets", "Google Sheets"), ("google-docs", "Google Docs"), ("notion", "Notion"), ("confluence", "Confluence"),
   ("sharepoint", "SharePoint"), ("onedrive", "OneDrive"), ("dropbox", "Dropbox"), ("box", "Box"), ("egnyte", "Egnyte"), ("coda", "Coda"), ("guru", "Guru"),
   ("airtable", "Airtable")]),
 ("Calendar", ["Sales", "Customer Success"], ["founder-business-ops"], [("google-calendar", "Google Calendar"), ("outlook-calendar", "Outlook Calendar")]),
 ("Work management", ["Service Operations", "Product"], ["services", "product-engineering", "founder-business-ops"],
  [("asana", "Asana"), ("monday", "Monday.com"), ("clickup", "ClickUp"), ("smartsheet", "Smartsheet"), ("trello", "Trello"), ("wrike", "Wrike"),
   ("basecamp", "Basecamp"), ("harvest", "Harvest"), ("toggl", "Toggl Track")]),
 ("Engineering and delivery", ["Engineering", "Product"], ["product-engineering"],
  [("jira", "Jira"), ("linear", "Linear"), ("github", "GitHub"), ("gitlab", "GitLab"), ("bitbucket", "Bitbucket"), ("sentry", "Sentry"),
   ("pagerduty", "PagerDuty"), ("datadog", "Datadog")]),
 ("Finance and billing", ["Finance"], ["finance"],
  [("stripe", "Stripe"), ("razorpay", "Razorpay"), ("cashfree", "Cashfree Payments"), ("paypal", "PayPal"), ("tally", "Tally"), ("quickbooks", "QuickBooks"),
   ("xero", "Xero"), ("netsuite", "NetSuite"), ("zoho-books", "Zoho Books"), ("freshbooks", "FreshBooks"), ("chargebee", "Chargebee"), ("paddle", "Paddle"),
   ("recurly", "Recurly"), ("brex", "Brex"), ("ramp", "Ramp"), ("expensify", "Expensify"), ("bill", "BILL"), ("vyapar", "Vyapar"), ("khatabook", "Khatabook")]),
 ("People and recruiting", ["HR"], ["human-resources"],
  [("bamboohr", "BambooHR"), ("workday", "Workday"), ("gusto", "Gusto"), ("rippling", "Rippling"), ("deel", "Deel"), ("darwinbox", "Darwinbox"), ("keka", "Keka"),
   ("zoho-people", "Zoho People"), ("personio", "Personio"), ("hibob", "HiBob"), ("greenhouse", "Greenhouse"), ("lever", "Lever"), ("ashby", "Ashby")]),
 ("Legal and compliance", ["Legal"], ["legal-compliance"],
  [("ironclad", "Ironclad"), ("vanta", "Vanta"), ("drata", "Drata"), ("onetrust", "OneTrust")]),
 ("Data and BI", ["RevOps", "Finance", "Product"], ["founder-business-ops", "revops"],
  [("postgresql", "PostgreSQL"), ("mysql", "MySQL"), ("snowflake", "Snowflake"), ("bigquery", "BigQuery"), ("databricks", "Databricks"), ("redshift", "Amazon Redshift"),
   ("metabase", "Metabase"), ("looker", "Looker"), ("power-bi", "Power BI"), ("tableau", "Tableau"), ("hex", "Hex"), ("fivetran", "Fivetran"),
   ("coupler", "Coupler.io"), ("cdata", "CData Connect AI")]),
 ("Commerce and logistics", ["Supply Chain"], ["founder-business-ops"],
  [("shopify", "Shopify"), ("woocommerce", "WooCommerce"), ("bigcommerce", "BigCommerce"), ("shiprocket", "Shiprocket")]),
]

MCP = [("filesystem", "Filesystem"), ("fetch", "Fetch"), ("memory", "Memory"), ("github", "GitHub"), ("slack", "Slack"), ("postgresql", "PostgreSQL"),
       ("brave-search", "Brave Search"), ("sentry", "Sentry"), ("notion", "Notion"), ("stripe", "Stripe"), ("playwright", "Playwright"),
       ("hex", "Hex"), ("bigquery", "BigQuery"), ("coupler", "Coupler.io"), ("cdata", "CData Connect AI")]
HOSTS = ["ChatGPT", "Claude", "Gemini", "Cursor", "GitHub Copilot", "Microsoft 365 Copilot", "Windsurf", "Perplexity", "Grok"]
INTERNAL = [("neon", "Neon", "Spine's database and One Auth"), ("circleci", "CircleCI", "Spine's CI"), ("cloudflare", "Cloudflare", "Spine's Workers and edge"),
            ("infisical", "Infisical", "Spine's secrets vault"), ("netlify", "Netlify", "hosting tool"), ("v0", "v0", "UI prototyping"),
            ("lovable", "Lovable", "prototyping accelerator (ADR-2026-11-25-01)"), ("hugging-face", "Hugging Face", "model hub"),
            ("resend", "Resend", "Spine's email delivery"), ("agentmail", "AgentMail", "agent inboxes"),
            ("composio", "Composio", "connection broker: shown as a connection option on entries (ADR-2026-11-25-02)")]
EXCLUDED = [("vercel", "Vercel", "not a deployment target (ADR-2026-11-25-01)"), ("descope", "Descope", "One Auth is Neon Auth; no Descope"),
            ("clerk", "Clerk", "conflicts with One Auth on Neon Auth (PR #847 open)")]
MODEL_PROVIDERS = [m for m in ["openai", "anthropic", "cohere", "perplexity", "kimi"] if m in catalog_ids]


# Same name, different product: Composio "Tally" is Tally Forms; this entry is Tally Solutions (accounting).
NO_COMPOSIO = {"tally"}


def composio(name, eid):
    if eid in NO_COMPOSIO:
        return None
    t = ck.get(norm(name)) or ck.get(norm(eid))
    return {"slug": t["slug"], "tier": t["tier"]} if t else None


entries, seen = [], set()
for cat, depts, doms, items in GROUPS:
    for eid, name in items:
        assert eid not in seen, eid
        seen.add(eid)
        sources = [s for s, ok in (("catalog", eid in catalog_ids), ("claude-account", eid in CLAUDE), ("prototype-report", eid in REPORTED)) if ok] or ["curated"]
        entries.append({"id": eid, "name": name, "assetType": "connector", "placement": "connector-marketplace", "category": cat,
                        "departments": depts, "domains": doms,
                        "connection": {"direct": eid in catalog_ids or eid in REPORTED, "composio": composio(name, eid)},
                        "liveRead": eid in LIVE_READ, "status": "not_connected",
                        "vetting": "listed" if eid in catalog_ids else "to-review", "sources": sources})
mcp = [{"id": f"{eid}-mcp", "name": name, "assetType": "mcp-server", "placement": "mcp-marketplace",
        "linkedConnector": eid if eid in seen else None, "status": "not_registered", "vetting": "to-review",
        "sources": ["prototype-report"] if eid in {"filesystem", "fetch", "memory", "github", "slack", "postgresql", "brave-search", "sentry", "notion", "stripe", "playwright"} else ["claude-account"]}
       for eid, name in MCP]
doc = {
    "$comment": "Curated inventory per ADR-2026-11-25-02. Input to packages/connectors after vetting; not a second catalog. Nothing is connected.",
    "version": 1, "curatedAt": "2026-11-25", "composioToolkitsGeneratedAt": generated_at,
    "rules": {"status": "Every listing starts not_connected; state comes from connection-state-resolver v1.",
              "composio": "Set only where an exact name or slug match exists in composio-toolkits.ts; tier copied from it.",
              "liveRead": "Only Google Drive and Google Calendar can run a live read today.",
              "composioExceptions": "tally: Composio's Tally is Tally Forms, not Tally Solutions accounting; no Composio match recorded."},
    "connectors": entries, "mcpServers": mcp,
    "aiHosts": [{"name": n, "placement": "connected-ai-hosts", "status": "not_connected"} for n in HOSTS],
    "claudeAccountConnections": {"placement": "connected-ai-hosts/claude", "rule": "Shown only to the person who connected them, as host-managed and verified only at use; never published or shared."},
    "internalEngineering": [{"id": i, "name": n, "placement": "apps/admin internal list", "reason": r} for i, n, r in INTERNAL],
    "excluded": [{"id": i, "name": n, "reason": r} for i, n, r in EXCLUDED],
    "modelProviders": {"ids": MODEL_PROVIDERS, "placement": "model gateway (OmniRoute)", "reason": "Model plane, not the capability marketplace; listed in catalog.ts today and should move out of it."},
}
json.dump(doc, open(sys.argv[2], "w"), indent=1, ensure_ascii=False)
open(sys.argv[2], "a").write("\n")

# Review document
c = doc["connectors"]
by = {}
for e in c:
    by.setdefault(e["category"], []).append(e)
lines = ["# Connector catalog curation (2026-11-25)", "",
         "Curated inventory for the Connector Marketplace and MCP Marketplace (ADR-2026-11-25-02). Data: "
         "`config/connectors/catalog-curation.json`. It is the input to `packages/connectors` after vetting, not a second catalog. "
         "**Nothing is connected**; every listing starts as Not connected.", "",
         f"- Connectors: **{len(c)}** in {len(by)} categories; already in the catalog: {sum(e['vetting']=='listed' for e in c)}; to review: {sum(e['vetting']=='to-review' for e in c)}.",
         f"- Available through Composio (exact match in the live toolkit list of {generated_at}): **{sum(1 for e in c if e['connection']['composio'])}** "
         f"({sum(1 for e in c if e['connection']['composio'] and e['connection']['composio']['tier']=='managed')} one-click managed, "
         f"{sum(1 for e in c if e['connection']['composio'] and e['connection']['composio']['tier']=='user-credential')} with the user's own key).",
         f"- Live read today: Google Drive, Google Calendar.",
         f"- MCP servers: {len(mcp)} (11 from the registry report, 4 data servers from the Claude account), linked to their connectors where both exist.",
         f"- AI hosts: {len(HOSTS)}, listed in Connected AI Hosts, not the marketplace.",
         f"- Internal engineering tools (not for customers): {', '.join(n for _, n, _ in INTERNAL)}.",
         f"- Excluded: {', '.join(f'{n} ({r})' for _, n, r in EXCLUDED)}.",
         f"- Model providers in `catalog.ts` ({', '.join(MODEL_PROVIDERS)}) belong to the model gateway and should move out of the connector catalog.",
         "- Claude plugins are not listed; useful skills are rebuilt as Spine skills on Spine capabilities.", "",
         "## Connectors by category", "",
         "| Category | Domains | Connectors (★ already in catalog · ⓒ Composio managed · ⓚ Composio with own key · ◉ live read) |", "| --- | --- | --- |"]
for cat, es in by.items():
    def mark(e):
        m = e["name"] + (" ★" if e["vetting"] == "listed" else "")
        cp = e["connection"]["composio"]
        if cp: m += " ⓒ" if cp["tier"] == "managed" else " ⓚ"
        if e["liveRead"]: m += " ◉"
        return m
    lines.append(f"| {cat} | {', '.join(es[0]['domains'])} | {', '.join(mark(e) for e in es)} |")
lines += ["", "## Vetting before an entry goes live", "",
          "1. Official API or MCP server, and who maintains it.", "2. Sign-in method (OAuth, API key) and the scopes it needs; read and write separated.",
          "3. Data residency and retention, and whether customer data leaves the region.", "4. The capability ids it would bind (`crm.account.read`, not a server name).",
          "5. A live read in a test workspace before the entry shows anything but Not connected.", ""]
open(sys.argv[3], "w").write("\n".join(lines))
print(json.dumps({"connectors": len(c), "categories": len(by), "listed": sum(e['vetting']=='listed' for e in c),
                  "composio": sum(1 for e in c if e['connection']['composio']), "mcp": len(mcp), "toolkits_parsed": len(toolkits)}))

# Package module for the marketplace (optional fourth argument).
if len(sys.argv) > 4:
    order = []
    for e in c:
        if e["category"] not in order:
            order.append(e["category"])
    rows = []
    for e in c:
        rows.append(json.dumps({"id": e["id"], "name": e["name"], "category": e["category"], "departments": e["departments"],
                                "domains": e["domains"], "composio": e["connection"]["composio"], "direct": e["connection"]["direct"],
                                "liveRead": e["liveRead"], "vetting": e["vetting"]}, ensure_ascii=False, separators=(",", ":")))
    ts = ["// GENERATED by scripts/connectors/curate-catalog.py from config/connectors/catalog-curation.json. Do not edit.",
          "// Curated marketplace inventory (ADR-2026-11-25-02). A listing is never a connection: status comes from the",
          "// connection registry. `composio` is set only from an exact match in composio-toolkits.ts.", "",
          'export type CuratedVetting = "listed" | "to-review";',
          "export interface CuratedConnector {", "  id: string;", "  name: string;", "  category: string;",
          "  departments: readonly string[];", "  domains: readonly string[];",
          '  composio: { slug: string; tier: "managed" | "user-credential" } | null;',
          "  /** Listed with a direct Spine connector in the catalog or the reported core set. */", "  direct: boolean;",
          "  /** Can run a live read today (Google Drive, Google Calendar). */", "  liveRead: boolean;", "  vetting: CuratedVetting;", "}", "",
          f'export const CURATED_CATALOG_DATE = "{doc["curatedAt"]}";',
          "export const CURATED_CATEGORIES: readonly string[] = " + json.dumps(order, ensure_ascii=False) + ";",
          "export const CURATED_CONNECTORS: readonly CuratedConnector[] = [", *[f"  {r}," for r in rows], "];", "",
          "/** Connected AI Hosts placement (ADR-2026-11-25-02). A host connects through Spine Network MCP and One Auth. */",
          "export interface CuratedAiHost {", "  id: string;", "  name: string;", "}", "",
          "export const CURATED_AI_HOSTS: readonly CuratedAiHost[] = [",
          *[f"  {json.dumps({'id': re.sub(r'[^a-z0-9]+', '-', h['name'].lower()).strip('-'), 'name': h['name']}, ensure_ascii=False, separators=(',', ':'))}," for h in doc["aiHosts"]],
          "];", "",
          "/** MCP Marketplace placement (ADR-2026-11-25-02): third-party MCP servers, none registered yet. */",
          "export interface CuratedMcpServer {", "  id: string;", "  name: string;",
          "  /** The curated connector this server belongs to, when there is one. */", "  linkedConnector: string | null;",
          "  vetting: CuratedVetting;", "}", "",
          "export const CURATED_MCP_SERVERS: readonly CuratedMcpServer[] = [",
          *[f"  {json.dumps({'id': m['id'], 'name': m['name'], 'linkedConnector': m['linkedConnector'], 'vetting': m['vetting']}, ensure_ascii=False, separators=(',', ':'))}," for m in doc["mcpServers"]],
          "];", ""]
    open(sys.argv[4], "w").write("\n".join(ts))
