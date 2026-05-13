# Plan: Tools Finalization + Connection Layer
**Date:** 2026-05-09  
**Status:** Planning  
**Scope:** Finalize 38-tool stack, then wire connections via Hermes batched agents

---

## Goal

Lock the final IW tool stack (no more decisions), then systematically connect each tool in prioritized batches using Hermes subagents. Parallel where possible, sequential where there are dependencies.

---

## Current State (what already exists)

```
INFRA (all active, no work needed)
  Cloudflare Workers     logged in as connect@integratewise.ai
  Supabase               keys in integratewise-live/.env
  Firebase               2 projects, firebase.json configured
  Redis                  URL in ops env
  GitHub                 gh logged in as NirmalPrinceJ
  Google OAuth / gcloud  authenticated

AUTOMATION (exists, not fully wired)
  n8n                    3 workflows in live/n8n-workflows/
                         morning-brief, linkedin-post, MCP variant
  Hermes                 MCP: Coda + IntegrateWise + Google Workspace

OPS DASHBOARD (skeleton exists)
  integratewise-ops      Vue3 + Vite + Firebase hosting
                         Scripts: seed.mjs, ingest scripts
                         Firebase functions configured
                         No live data feeds yet

DOCS (scattered, not canonical)
  integratewise-live/docs/    69 MDs — most current
  integratewise-docs-site/    108 MDs — near duplicate
  coda_docs/                  11 JSONs — platform knowledge
  Downloads/                  47K ops doc + stack plan
```

---

## Final Tool Stack (38 tools — LOCKED)

### Already Active (12)
- Cloudflare, Supabase, Firebase/GCP, Redis, GitHub
- Google OAuth, Google Drive
- OpenRouter, Hermes, Freepik
- n8n, Marimo (installed)

### Add — Batch 1: Hermes Gateway (Day 1)
- Telegram bot (Hermes phone control)
- Slack tokens (team comms + IW connector)
- GitHub token in Hermes .env
- Freepik key in Hermes .env
- Exa API key (web search)

### Add — Batch 2: Business Accounts (Day 1-2)
- HubSpot Free (CRM + pipeline)
- MailerLite (email marketing, free 1k)
- Resend (transactional email, free 3k/mo)
- Linear (PM + showcase)
- Calendly (scheduling, free)
- PostHog (analytics)
- Canva (design, free)
- NotebookLM (knowledge synthesis, Google account)

### Add — Batch 3: Infra (Day 2)
- CouchDB on GCP e2-micro (canonical doc store)
- Google Admin SSO (IW tenant auth)

### Add — Batch 4: Payments + Compliance (Week 1)
- Razorpay (India, KYC required)
- Stripe (international)
- Zoho Books (GST invoicing)

### Add — Batch 5: Social + Marketing (Week 1)
- Meta Business Suite (FB + IG)
- Meta Ads Manager + Pixel
- LinkedIn API / Hermes browser
- X/Twitter (xurl skill exists)

### Add — Batch 6: Pipedrive (Week 2, showcase mirror)
- Mirror HubSpot → Pipedrive via Hermes/n8n

### Deferred
- Intercom (at first beta user)
- Sentry (at beta)
- Discord (community, later)
- WATI/WhatsApp Business (before India launch)

---

## Proposed Approach

Two phases, strict order:

```
PHASE 1 — FINALIZE (lock accounts, get keys)
  No code. Just: sign up, get API key, store in ~/.hermes/.env or repo .env
  Human does: Razorpay KYC, Stripe setup, Meta page creation
  Hermes does: everything that's just a key/token retrieval

PHASE 2 — CONNECT (wire each tool into system)
  Hermes spawns batched subagents
  Each agent: configures one integration end-to-end
  Validates: test call, confirm data flows
  Documents: writes result to CouchDB canonical doc
```

---

## Step-by-Step Execution Plan

### PHASE 1 — Account Creation (you do these, 5-30 min each)

```
P1.1  HubSpot          hubspot.com/crm → free account → note API key
P1.2  MailerLite       mailerlite.com → free account → API key
P1.3  Resend           resend.com → free account → API key
P1.4  Linear           linear.app → free account → workspace slug + API key
P1.5  Calendly         calendly.com → free → connect Google Calendar
P1.6  PostHog          posthog.com → free cloud → project API key
P1.7  Canva            canva.com → free → brand kit (colors: #FFE1CC, #FBBF24)
P1.8  NotebookLM       notebooklm.google.com → Google login (already done)
P1.9  Exa              exa.ai → free account → API key
P1.10 Razorpay         razorpay.com → KYC (India, needs Aadhaar/PAN)
P1.11 Stripe           stripe.com → international account
P1.12 Zoho Books       zohobooks.com → GST setup with GSTIN
P1.13 Meta Business    business.facebook.com → create IW page + ad account
P1.14 Telegram bot     @BotFather → /newbot → token
P1.15 Slack tokens     api.slack.com → existing app → Bot + App tokens
P1.16 Google Admin SSO admin.google.com → configure OAuth for IW tenant
```

### PHASE 2 — Connection Batches (Hermes runs these)

**Batch A — Hermes Config (parallel, ~15 min)**
```
Agent A1: Slack gateway
  - Add SLACK_BOT_TOKEN + SLACK_APP_TOKEN to ~/.hermes/.env
  - Configure channels: general, integratewise, ops, product
  - Test: send message to #ops
  - File: ~/.hermes/config.yaml (slack section)

Agent A2: Telegram gateway  
  - Add TELEGRAM_BOT_TOKEN to ~/.hermes/.env
  - Enable Hermes Telegram gateway
  - Test: send /status from phone
  - File: ~/.hermes/config.yaml (telegram section)

Agent A3: Env keys
  - GITHUB_TOKEN → ~/.hermes/.env
  - FREEPIK_API_KEY → ~/.hermes/.env (copy from ops env)
  - EXA_API_KEY → ~/.hermes/.env
  - Test each: one API call per key
```

**Batch B — CouchDB on GCP (sequential, ~45 min)**
```
Step B1: Provision
  - gcloud compute instances create iw-docs-store \
      --machine-type=e2-micro \
      --zone=asia-south1-a \
      --image-family=debian-12 \
      --image-project=debian-cloud
  - Open port 5984

Step B2: Install CouchDB
  - SSH in, install via apt
  - Configure admin credentials
  - Enable CORS for local dev

Step B3: Schema
  Create database: iw_canonical_docs
  Document structure:
  {
    _id: "<domain>/<slug>",
    doc_type: "architecture|product|gtm|ops|runbook|playbook|design",
    domain: "tech|product|gtm|operations|design",
    title: "",
    content: "",
    source: "gdrive|coda|github|manual|hermes-generated",
    source_ref: "",
    tags: [],
    version: 1,
    created_at: "",
    updated_at: ""
  }

Step B4: Wire Marimo
  - Install couchdb3 Python package
  - Create first notebook: iw_doc_explorer.py
  - Connects to CouchDB, lists all docs by domain
  - Path: ~/marimo/iw_doc_explorer.py
```

**Batch C — Knowledge Extraction (parallel, ~1 hr)**
```
Agent C1: Google Drive extraction
  - Use gws MCP to list IW-related Drive files
  - Extract: decks, docs, sheets → normalize to markdown
  - Write each as CouchDB record (source: gdrive)

Agent C2: Coda extraction
  - Use Coda MCP → read all 11 doc JSONs
  - Extract pages and tables → normalize
  - Write each as CouchDB record (source: coda)

Agent C3: GitHub docs import
  - Read integratewise-live/docs/ (69 MDs)
  - Deduplicate against docs-site (108 MDs)
  - Write canonical version of each to CouchDB (source: github)

Agent C4: Downloads extraction
  - Parse Pasted text(31).txt (47K lines) → split by section headers
  - Parse integratewise_complete_operational_stack_plan.md
  - Write key sections as CouchDB records (source: manual)
```

**Batch D — Analytics + Business Tools (parallel, ~30 min)**
```
Agent D1: PostHog
  - Add POSTHOG_KEY to integratewise-live .env
  - Add PostHog snippet to marketing site (TanStack)
  - Wire pageview + identify calls

Agent D2: HubSpot
  - Add HUBSPOT_API_KEY to ops env
  - Create IW pipeline: Lead → Demo Booked → Qualified → Customer
  - Connect Gmail to HubSpot inbox

Agent D3: MailerLite + Resend
  - Add keys to ops env
  - Create first list: "Early Access"
  - Wire Resend for transactional (welcome email template)

Agent D4: Linear
  - Create IW workspace
  - Import current milestones from integratewise-live AGENTS.md
  - Add LINEAR_API_KEY to ops env
```

**Batch E — n8n Workflows (parallel, ~30 min)**
```
Agent E1: Wire existing workflows
  - morning-brief-simple.json → activate, test
  - weekly-linkedin-post.json → connect LinkedIn, test

Agent E2: New workflows
  - HubSpot → Coda sync (new lead → Coda table)
  - MailerLite → PostHog sync (subscriber → analytics event)
  - GitHub activity → Linear (auto-create issues from PR labels)

Agent E3: CouchDB sync cron
  - Weekly: re-read Drive + Coda → update CouchDB records
  - Hermes cron: "every sunday 8am re-extract all sources"
```

**Batch F — Social + Meta (parallel, ~45 min)**
```
Agent F1: Meta Business Suite
  - Connect FB page + IG account
  - Install Meta Pixel on marketing site
  - Connect to PostHog for unified funnel

Agent F2: LinkedIn
  - Verify xurl or LinkedIn API key works
  - Set up Hermes daily content cron

Agent F3: Canva brand kit
  - Set brand colors: #FFE1CC (accent), #FBBF24 (highlight), #3730A3 (indigo)
  - Upload IW logo
  - Create content templates: LinkedIn post, story, email header
```

---

## Files That Will Change

```
~/.hermes/.env                          API keys: GitHub, Freepik, Exa, Slack, Telegram
~/.hermes/config.yaml                   Gateway config: Slack + Telegram sections
/Users/nirmal/Github/integratewise-live/.env    PostHog, HubSpot, MailerLite, Linear, Resend
/Users/nirmal/Github/integratewise-live/apps/web/  PostHog snippet added
/Users/nirmal/Github/integratewise-live/n8n-workflows/   3 new workflow JSONs
~/marimo/iw_doc_explorer.py             New Marimo notebook
CouchDB iw_canonical_docs               New DB, populated from all sources
```

---

## Validation Steps Per Batch

```
Batch A: hermes status → shows Slack + Telegram connected
Batch B: curl http://<GCP-IP>:5984/iw_canonical_docs → returns doc count
Batch C: CouchDB query → docs from all 4 sources present
Batch D: PostHog dashboard shows events; HubSpot has IW pipeline
Batch E: n8n → all workflows green; morning brief arrives
Batch F: Meta Pixel fires on marketing site; Canva kit saved
```

---

## Dependencies (must be sequential)

```
P1 (accounts) must complete before Phase 2 batches
Batch B (CouchDB) must complete before Batch C (extraction)
Batch A (env keys) must complete before Batches D/E/F (use those keys)
Batches C/D/E/F can all run in parallel after A + B done
```

---

## Risks and Open Questions

```
RISK 1: Razorpay KYC takes 2-5 business days → payments blocked until then
RISK 2: Meta Business account may need phone/ID verification (~1 day delay)
RISK 3: WATI WhatsApp approval can take 1-2 weeks → defer to India launch prep
RISK 4: CouchDB on e2-micro has no backup by default → add GCS snapshot after setup

OPEN:
  - Which Gmail account connects to HubSpot? connect@integratewise.ai?
  - Ghost blog: self-hosted on CF Pages or ghost.io free trial?
  - Pipedrive: start trial now or after HubSpot is populated?
  - Zoho Books: sole proprietor or company entity for GST?
```

---

## Execution Trigger

When Nirmal confirms:
1. All Phase 1 accounts created (keys ready)
2. Any open questions above answered

Then Hermes runs: Batch A immediately → Batch B → Batches C/D/E/F in parallel.

No manual steps required after Phase 1. Hermes handles all of Phase 2.
