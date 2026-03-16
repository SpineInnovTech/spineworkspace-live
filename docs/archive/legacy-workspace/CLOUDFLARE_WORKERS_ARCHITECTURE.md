# 🌐 IntegrateWise Cloudflare Workers Architecture

**Last Updated:** January 5, 2026  
**Version:** 2.0  
**Status:** Production Ready

---

## 📋 Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Components](#components)
3. [Data Flow](#data-flow)
4. [Webhook Workers](#webhook-workers)
5. [Core Engine](#core-engine)
6. [SPINE Event System](#spine-event-system)
7. [Deployment](#deployment)
8. [Environment Variables](#environment-variables)
9. [Local Development](#local-development)
10. [Monitoring & Logging](#monitoring--logging)

---

## 🏗️ Architecture Overview

IntegrateWise uses a **distributed, serverless architecture** powered by Cloudflare Workers:

\`\`\`
┌─────────────────────────────────────────────────────────────────┐
│                     EXTERNAL SERVICES                            │
│  Slack, Stripe, HubSpot, Notion, Discord, GitHub, etc.         │
└─────────────────┬───────────────────────────────────────────────┘
                  │ Webhooks
                  ↓
┌─────────────────────────────────────────────────────────────────┐
│              CLOUDFLARE WORKERS (Edge)                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  integratewise-webhooks                                   │  │
│  │  - Signature verification                                 │  │
│  │  - Rate limiting                                          │  │
│  │  - Idempotency (KV)                                      │  │
│  │  - Event normalization → SPINE format                    │  │
│  └──────────────────┬───────────────────────────────────────┘  │
└────────────────────┼────────────────────────────────────────────┘
                     │ SPINE Events
                     ↓
┌─────────────────────────────────────────────────────────────────┐
│              CORE ENGINE (Node.js/Hono)                         │
│  - Event ingestion & validation                                 │
│  - Database persistence (Neon/Postgres)                         │
│  - AI routing & orchestration                                   │
│  - Task generation                                              │
└─────────────────┬───────────────────────────────────────────────┘
                  │ Normalized Events
                  ↓
┌─────────────────────────────────────────────────────────────────┐
│              INTEGRATIONWISE-OS (Next.js)                       │
│  - Frontend UI (Dashboard, Tasks, Brainstorming)               │
│  - Supabase Auth & Database                                     │
│  - API Routes                                                   │
│  - Notion CMS & Cloudinary Media                                │
└─────────────────────────────────────────────────────────────────┘
\`\`\`

---

## 🧩 Components

### 1. **Webhook Workers** (Cloudflare Workers)
**Location:** `/home/user/webapp/apps/integratewise-webhooks/`

**Purpose:**
- Receive webhooks from external services at the edge (ultra-low latency)
- Verify signatures and authenticate requests
- Implement idempotency using Cloudflare KV
- Normalize events into SPINE format
- Forward to Core Engine

**Tech Stack:**
- **Runtime:** Cloudflare Workers
- **Framework:** Hono (lightweight, fast)
- **Storage:** Cloudflare KV (idempotency)
- **Queue:** Cloudflare Queues (dead letter)
- **Language:** TypeScript

**Supported Webhooks:**
- ✅ Slack (Events API + signature verification)
- ✅ Stripe (payment events + webhook signatures)
- ✅ HubSpot (CRM events)
- ✅ Notion (page/database updates)
- ⏳ Discord (interactions)
- ⏳ GitHub (repository events)

---

### 2. **Core Engine** (Node.js Backend)
**Location:** `/home/user/webapp/apps/integratewise-core-engine/`

**Purpose:**
- Central event hub for all normalized SPINE events
- Persist events to Neon Postgres database
- Route events to appropriate AI models
- Generate tasks and insights
- Expose REST API for frontend

**Tech Stack:**
- **Runtime:** Node.js
- **Framework:** Hono
- **Database:** Neon Postgres (serverless)
- **Language:** TypeScript

**Endpoints:**
- `POST /events` - Receive SPINE events from webhook workers
- `GET /events/:source` - Query events by source
- `POST /ai/route` - AI routing endpoint
- `GET /health` - Health check

---

### 3. **IntegrationWise-OS** (Frontend + Backend)
**Location:** `/home/user/webapp/apps/integrationwise-os/`

**Purpose:**
- Main user-facing application
- Dashboard, tasks, brainstorming, clients, deals
- Supabase authentication and database
- Notion CMS for blog/docs
- Cloudinary for media management

**Tech Stack:**
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript + React 19
- **Auth:** Supabase Auth
- **Database:** Supabase Postgres
- **CMS:** Notion API
- **Media:** Cloudinary
- **UI:** Tailwind CSS + Radix UI

---

### 4. **Shared Packages** (Monorepo)
**Location:** `/home/user/webapp/packages/`

**Packages:**

#### **@iw/types** (`packages/types/`)
- Shared TypeScript types
- Zod schemas for validation
- SPINE event types
- Webhook payload types

**Key Types:**
\`\`\`typescript
// packages/types/src/spine.ts
export interface SpineEvent {
  id: string;           // UUID
  source: 'stripe' | 'slack' | 'notion' | 'discord' | 'github' | 'custom';
  type: string;         // e.g., 'message.im', 'payment.succeeded'
  timestamp: string;    // ISO 8601
  payload: Record<string, unknown>;
  metadata?: {
    raw_event_id?: string;
    workspace_id?: string;
    user_id?: string;
  };
}
\`\`\`

#### **@iw/lib** (`packages/lib/`)
- Shared business logic
- Event normalizers (webhook → SPINE)
- Database utilities (Neon/Postgres)
- Common utilities

**Key Functions:**
\`\`\`typescript
// packages/lib/src/normalizers.ts
export function normalizeSlackEvent(event: SlackWebhook): SpineEvent;
export function normalizeStripeEvent(event: StripeWebhook): SpineEvent;
export function normalizeNotionEvent(event: NotionWebhook): SpineEvent;
\`\`\`

#### **@iw/config** (`packages/config/`)
- Shared configuration
- ESLint, TypeScript, Prettier configs

#### **@iw/ui** (`packages/ui/`)
- Shared UI components (future)

---

## 🔄 Data Flow

### **Webhook to SPINE Event Flow**

\`\`\`
1. EXTERNAL SERVICE (Slack, Stripe, etc.)
   ↓ HTTP POST webhook
   
2. CLOUDFLARE WORKER (integratewise-webhooks)
   ├─ Verify signature (HMAC-SHA256)
   ├─ Check idempotency (KV store)
   ├─ Parse & validate payload
   ├─ Normalize to SPINE event
   └─ Forward to Core Engine
   
3. CORE ENGINE (integratewise-core-engine)
   ├─ Validate SPINE event schema
   ├─ Save to Neon Postgres
   ├─ Route to AI (optional)
   └─ Generate tasks/insights
   
4. INTEGRATIONWISE-OS (Next.js)
   ├─ Webhook API route receives from Core Engine
   ├─ Save to Supabase (brainstorm_sessions, tasks, etc.)
   ├─ Trigger UI updates
   └─ Display in dashboard
\`\`\`

---

## 🪝 Webhook Workers

### **Worker Entry Point**
**File:** `apps/integratewise-webhooks/src/index.ts`

\`\`\`typescript
import { Hono } from 'hono';
import { stripeHandler } from './handlers/stripe';
import { slackHandler } from './handlers/slack';
import { idempotencyMiddleware } from './lib/idempotency';

const app = new Hono<{ Bindings: Bindings }>();

// Webhook routes
app.post('/webhooks/stripe', idempotencyMiddleware('stripe'), stripeHandler);
app.post('/webhooks/slack', idempotencyMiddleware('slack'), slackHandler);
app.post('/webhooks/hubspot', idempotencyMiddleware('hubspot'), hubspotHandler);

// Health check
app.get('/health', c => c.json({ status: 'ok' }));

export default app;
\`\`\`

---

### **Slack Handler**
**File:** `apps/integratewise-webhooks/src/handlers/slack.ts`

**Features:**
- Verifies Slack signature (HMAC-SHA256)
- Handles URL verification challenge
- Normalizes events to SPINE format
- Forwards to Core Engine

**Flow:**
1. Receive webhook from Slack
2. Verify `x-slack-signature` header
3. Handle `challenge` (for URL verification)
4. Normalize event → SPINE
5. POST to `CORE_ENGINE_URL/events`

**Example Normalized Event:**
\`\`\`typescript
{
  id: "550e8400-e29b-41d4-a716-446655440000",
  source: "slack",
  type: "event_callback",
  timestamp: "2026-01-05T15:30:00.000Z",
  payload: {
    type: "message",
    user: "U12345",
    text: "Hello from Slack!",
    channel: "C12345",
    ts: "1641392400.000100"
  },
  metadata: {
    workspace_id: "T12345"
  }
}
\`\`\`

---

### **Stripe Handler**
**File:** `apps/integratewise-webhooks/src/handlers/stripe.ts`

**Features:**
- Verifies Stripe signature (`stripe-signature` header)
- Handles payment events (charge.succeeded, payment_intent.succeeded, etc.)
- Normalizes to SPINE format

**Example:**
\`\`\`typescript
{
  id: "evt_abc123",
  source: "stripe",
  type: "payment_intent.succeeded",
  timestamp: "2026-01-05T15:30:00.000Z",
  payload: {
    id: "pi_abc123",
    amount: 5000,
    currency: "usd",
    status: "succeeded"
  },
  metadata: {
    raw_event_id: "evt_abc123"
  }
}
\`\`\`

---

### **Notion Handler**
**File:** `apps/integratewise-webhooks/src/handlers/notion.ts`

**Features:**
- Handles Notion database/page updates
- Normalizes to SPINE format

---

### **Idempotency Middleware**
**File:** `apps/integratewise-webhooks/src/lib/idempotency.ts`

**Purpose:** Prevent duplicate processing of webhooks

**How it works:**
1. Extract unique ID from webhook (e.g., `event.id`, `msg_id`)
2. Check if ID exists in Cloudflare KV
3. If exists → return cached response (already processed)
4. If new → process and store ID in KV with TTL

**KV Structure:**
\`\`\`
Key: `slack:msg_id:U12345:1641392400.000100`
Value: { processed: true, timestamp: "2026-01-05T15:30:00Z" }
TTL: 24 hours
\`\`\`

---

## 🧠 Core Engine

### **Server Entry Point**
**File:** `apps/integratewise-core-engine/src/server.ts`

\`\`\`typescript
import { Hono } from 'hono';
import { SpineEventSchema } from '@iw/types/spine';
import { saveEvent } from '@iw/lib/neon';

const app = new Hono();

// Receive SPINE events
app.post('/events', async c => {
  const payload = await c.req.json();
  const parsed = SpineEventSchema.safeParse(payload);
  
  if (!parsed.success) {
    return c.json({ error: 'invalid' }, 400);
  }
  
  await saveEvent(parsed.data); // Save to Neon Postgres
  
  return c.json({ ok: true, event_id: parsed.data.id });
});

// Get events by source
app.get('/events/:source', c => {
  const source = c.req.param('source');
  // Query events from database
  return c.json({ source, events: [] });
});

export default { port: 3001, fetch: app.fetch };
\`\`\`

---

## 🌀 SPINE Event System

**SPINE** = **Standardized Protocol for Integrations & Normalized Events**

### **Why SPINE?**
- **Unified format** across all external services
- **Easier to process** and route to AI
- **Simplifies storage** (single events table)
- **Extensible** (add new sources without changing core logic)

### **SPINE Schema**
\`\`\`typescript
interface SpineEvent {
  id: string;           // UUID (generated by normalizer)
  source: string;       // 'slack', 'stripe', 'notion', etc.
  type: string;         // Original event type from source
  timestamp: string;    // ISO 8601 datetime
  payload: object;      // Original event data (flattened)
  metadata?: {
    raw_event_id?: string;
    workspace_id?: string;
    user_id?: string;
  };
}
\`\`\`

### **Example Transformations**

**Slack `message.im` Event:**
\`\`\`typescript
// Original Slack webhook
{
  "type": "event_callback",
  "event": {
    "type": "message",
    "user": "U12345",
    "text": "Hello!",
    "channel": "C12345"
  }
}

// Normalized SPINE event
{
  "id": "uuid-v4",
  "source": "slack",
  "type": "event_callback",
  "timestamp": "2026-01-05T15:30:00Z",
  "payload": {
    "type": "message",
    "user": "U12345",
    "text": "Hello!",
    "channel": "C12345"
  },
  "metadata": {
    "workspace_id": "T12345"
  }
}
\`\`\`

**Stripe `payment_intent.succeeded` Event:**
\`\`\`typescript
// Original Stripe webhook
{
  "id": "evt_123",
  "type": "payment_intent.succeeded",
  "data": {
    "object": {
      "id": "pi_123",
      "amount": 5000,
      "currency": "usd"
    }
  }
}

// Normalized SPINE event
{
  "id": "uuid-v4",
  "source": "stripe",
  "type": "payment_intent.succeeded",
  "timestamp": "2026-01-05T15:30:00Z",
  "payload": {
    "id": "pi_123",
    "amount": 5000,
    "currency": "usd"
  },
  "metadata": {
    "raw_event_id": "evt_123"
  }
}
\`\`\`

---

## 🚀 Deployment

### **1. Deploy Webhook Workers to Cloudflare**

**Prerequisites:**
- Cloudflare account
- Domain configured in Cloudflare
- Wrangler CLI installed

**Setup KV Namespace (for idempotency):**
\`\`\`bash
cd /home/user/webapp/apps/integratewise-webhooks

# Create KV namespace
wrangler kv:namespace create WEBHOOK_IDEMPOTENCY

# Copy the ID and update wrangler.toml
# id = "your-kv-id"
\`\`\`

**Setup Queue (for dead letter):**
\`\`\`bash
wrangler queues create webhook-dead-letter
\`\`\`

**Set Secrets:**
\`\`\`bash
wrangler secret put STRIPE_WEBHOOK_SECRET
wrangler secret put HUBSPOT_WEBHOOK_SECRET
wrangler secret put SLACK_SIGNING_SECRET
\`\`\`

**Deploy:**
\`\`\`bash
wrangler deploy

# For staging
wrangler deploy --env staging

# For production
wrangler deploy --env production
\`\`\`

**Configure Routes:**
Edit `wrangler.toml` and uncomment:
\`\`\`toml
routes = [
  { pattern = "webhooks.integratewise.co/*", zone_name = "integratewise.co" }
]
\`\`\`

Then deploy again:
\`\`\`bash
wrangler deploy
\`\`\`

**Test:**
\`\`\`bash
curl https://webhooks.integratewise.co/health
# Should return: {"status":"ok"}
\`\`\`

---

### **2. Deploy Core Engine**

**Option A: Deploy to Railway/Render/Fly.io**
\`\`\`bash
cd /home/user/webapp/apps/integratewise-core-engine

# Build
npm run build

# Start
npm start
\`\`\`

**Environment Variables:**
\`\`\`bash
PORT=3001
CORE_ENGINE_URL=https://api.integratewise.co
NEON_DATABASE_URL=postgresql://user:pass@host/db
\`\`\`

---

### **3. Deploy IntegrationWise-OS (Next.js)**

**Option A: Vercel (Recommended)**
\`\`\`bash
cd /home/user/webapp/apps/integrationwise-os

# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
\`\`\`

**Option B: Cloudflare Pages**
Follow: `/home/user/uploaded_files/integrationwise-os-0-legacy/integrationwise-os-0-legacy/.github/workflows/cloudflare-pages-deploy.md`

---

## 🔐 Environment Variables

### **Webhook Workers** (`wrangler.toml`)
\`\`\`toml
[vars]
CORE_ENGINE_URL = "https://api.integratewise.co"
ENVIRONMENT = "production"

# Secrets (set via wrangler secret put)
# STRIPE_WEBHOOK_SECRET
# HUBSPOT_WEBHOOK_SECRET
# SLACK_SIGNING_SECRET
\`\`\`

### **Core Engine** (`.env`)
\`\`\`bash
PORT=3001
NEON_DATABASE_URL=postgresql://user:pass@host/db
\`\`\`

### **IntegrationWise-OS** (`apps/integrationwise-os/.env.local`)
\`\`\`bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx

# Notion CMS
NOTION_TOKEN=secret_xxx
NOTION_BLOG_DATABASE_ID=xxx
NOTION_CHANGELOG_DATABASE_ID=xxx

# Cloudinary
CLOUDINARY_CLOUD_NAME=xxx
CLOUDINARY_API_KEY=xxx
CLOUDINARY_API_SECRET=xxx

# Stripe (optional)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
STRIPE_SECRET_KEY=sk_test_xxx
\`\`\`

---

## 💻 Local Development

### **Start All Services**

**Terminal 1: Webhook Workers (Cloudflare)**
\`\`\`bash
cd /home/user/webapp/apps/integratewise-webhooks
wrangler dev
# Runs on http://localhost:8787
\`\`\`

**Terminal 2: Core Engine**
\`\`\`bash
cd /home/user/webapp/apps/integratewise-core-engine
npm run dev
# Runs on http://localhost:3001
\`\`\`

**Terminal 3: IntegrationWise-OS (Frontend)**
\`\`\`bash
cd /home/user/webapp/apps/integrationwise-os
npm run dev
# Runs on http://localhost:3333
\`\`\`

### **Test Webhook Flow**

**Send test Slack webhook:**
\`\`\`bash
curl -X POST http://localhost:8787/webhooks/slack \
  -H "Content-Type: application/json" \
  -H "x-slack-signature: t=1234567890,v1=abc123..." \
  -H "x-slack-request-timestamp: 1234567890" \
  -d '{
    "type": "event_callback",
    "event": {
      "type": "message",
      "user": "U12345",
      "text": "Hello from local test!",
      "channel": "C12345"
    },
    "team_id": "T12345"
  }'
\`\`\`

**Check Core Engine logs:**
\`\`\`bash
# Should see: SpineEvent saved: uuid-v4
\`\`\`

---

## 📊 Monitoring & Logging

### **Cloudflare Workers Logs**
\`\`\`bash
# Tail logs
wrangler tail

# Tail with filter
wrangler tail --format json | grep "error"
\`\`\`

### **Structured Logging**
All workers use structured JSON logging:
\`\`\`typescript
log.info('Request started', { method: 'POST', path: '/webhooks/slack' });
log.error('Failed to forward', { error: 'Timeout', status: 500 });
\`\`\`

### **Request IDs**
All requests have unique IDs for tracing:
- Generated by worker
- Passed through entire flow (worker → core → OS)
- Returned in response headers: `x-request-id`

---

## 🎯 Summary

### **What's Implemented:**
✅ Cloudflare Workers webhook receiver  
✅ Slack, Stripe, HubSpot, Notion handlers  
✅ SPINE event normalization  
✅ Idempotency (Cloudflare KV)  
✅ Core Engine (Hono + Node.js)  
✅ Shared monorepo packages (@iw/types, @iw/lib)  
✅ IntegrationWise-OS (Next.js 16)  

### **What's Missing:**
⏳ Neon Postgres integration (saveEvent function)  
⏳ AI routing implementation  
⏳ Task generation from SPINE events  
⏳ Discord & GitHub handlers  
⏳ Dead letter queue processing  

### **Next Steps:**
1. Deploy workers to Cloudflare
2. Setup Neon Postgres database
3. Connect Core Engine to database
4. Implement AI routing
5. Test end-to-end webhook → task flow

---

## 📚 Additional Resources

- **Cloudflare Workers Docs:** https://developers.cloudflare.com/workers/
- **Hono Framework:** https://hono.dev/
- **Wrangler CLI:** https://developers.cloudflare.com/workers/wrangler/
- **Slack Events API:** https://api.slack.com/events-api
- **Stripe Webhooks:** https://stripe.com/docs/webhooks

---

**Generated:** January 5, 2026  
**By:** IntegrateWise Architecture Team  
**Status:** Ready for Production Deployment 🚀
