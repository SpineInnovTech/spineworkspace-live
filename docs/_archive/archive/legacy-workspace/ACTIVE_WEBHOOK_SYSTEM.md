# 🎯 IntegrateWise ACTIVE Webhook System

**Last Updated:** January 5, 2026  
**Status:** ✅ LIVE & RUNNING  
**URL:** `webhooks.integratewise.online`

---

## 🚀 What's ACTUALLY Running

You have **TWO webhook implementations**:

### 1. ✅ **ACTIVE: Next.js API Routes** (Currently Live)
**Location:** `/home/user/webapp/apps/integrationwise-os/app/api/webhooks/`  
**URL:** `https://webhooks.integratewise.online/api/webhooks/*`  
**Status:** 🟢 DEPLOYED & ACTIVE

### 2. ⏳ **READY: Cloudflare Workers** (Not Yet Deployed)
**Location:** `/home/user/webapp/apps/integratewise-webhooks/`  
**URL:** `https://webhooks.integratewise.co/*` (commented out in wrangler.toml)  
**Status:** 🟡 CODE READY, NOT DEPLOYED

---

## 🟢 ACTIVE System (Next.js)

### **Active Webhook Endpoints:**

\`\`\`
✅ /api/webhooks/slack          - Slack Events API
✅ /api/webhooks/discord         - Discord Interactions
✅ /api/webhooks/hubspot         - HubSpot CRM
✅ /api/webhooks/asana           - Asana Project Updates
✅ /api/webhooks/brainstorm      - Brainstorming Layer
✅ /api/webhooks/[provider]      - Generic webhook handler
✅ /api/webhooks/health          - Health check
\`\`\`

### **Supported Providers (Generic Handler):**

From `app/api/webhooks/[provider]/route.ts`:

\`\`\`typescript
const PROVIDERS = {
  razorpay: { signature: "HMAC-SHA256", header: "x-razorpay-signature" },
  github: { signature: "HMAC-SHA256", header: "x-hub-signature-256" },
  vercel: { signature: "HMAC-SHA1", header: "x-vercel-signature" },
  hubspot: { signature: "HMAC-SHA256", header: "x-hubspot-signature-v3" },
  todoist: { signature: null, header: null },
  notion: { signature: null, header: null },
  asana: { signature: "HMAC-SHA256", header: "x-hook-signature" },
  "ai-relay": { signature: "HMAC-SHA256", header: "x-ai-relay-signature" },
}
\`\`\`

---

## 📊 Current Architecture (What's LIVE)

\`\`\`
┌────────────────────────────────────────────────────┐
│  External Services (Slack, GitHub, HubSpot, etc.) │
└────────────────┬───────────────────────────────────┘
                 │ Webhooks
                 ↓
┌────────────────────────────────────────────────────┐
│  webhooks.integratewise.online                     │
│  (Next.js API Routes)                              │
│                                                     │
│  /api/webhooks/slack        ✅ ACTIVE              │
│  /api/webhooks/discord      ✅ ACTIVE              │
│  /api/webhooks/hubspot      ✅ ACTIVE              │
│  /api/webhooks/brainstorm   ✅ ACTIVE              │
│  /api/webhooks/[provider]   ✅ ACTIVE              │
│                                                     │
│  Features:                                         │
│  • Signature verification (HMAC-SHA256)           │
│  • Supabase storage (webhooks table)              │
│  • Activity logging                                │
│  • Interaction tracking for AI                     │
└────────────────┬───────────────────────────────────┘
                 │
                 ↓
┌────────────────────────────────────────────────────┐
│  Supabase Database                                 │
│  • webhooks table                                  │
│  • interactions table                              │
│  • activities table                                │
│  • brainstorm_sessions table                       │
└────────────────────────────────────────────────────┘
\`\`\`

---

## 🔧 Active Webhook Details

### **1. Slack Webhook** ✅
**File:** `app/api/webhooks/slack/route.ts`  
**Endpoint:** `POST /api/webhooks/slack`

**Features:**
- Verifies Slack signature (`x-slack-signature`)
- Handles URL verification challenge
- Stores messages in `chat_messages` table
- Creates tasks on `app_mention` events
- Logs to `webhooks` table

**Example:**
\`\`\`bash
curl -X POST https://webhooks.integratewise.online/api/webhooks/slack \
  -H "x-slack-signature: v0=abc123..." \
  -H "x-slack-request-timestamp: 1234567890" \
  -d '{"type":"event_callback","event":{"type":"message","text":"Hello"}}'
\`\`\`

---

### **2. Brainstorm Webhook** ✅
**File:** `app/api/webhooks/brainstorm/route.ts`  
**Endpoint:** `POST /api/webhooks/brainstorm`

**Features:**
- Receives brainstorming data from external sources
- Stores in `brainstorm_sessions` table
- Triggers AI analysis (async)
- Creates activity log

**Payload:**
\`\`\`json
{
  "title": "Product Strategy Session",
  "description": "Q1 2026 roadmap discussion",
  "content": "Full brainstorming context...",
  "participants": ["Alice", "Bob"],
  "session_type": "strategy",
  "source_url": "https://slack.com/...",
  "metadata": {}
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "session_id": "uuid-v4"
}
\`\`\`

---

### **3. Generic Provider Webhook** ✅
**File:** `app/api/webhooks/[provider]/route.ts`  
**Endpoint:** `POST /api/webhooks/{provider}`

**Supported Providers:**
- Razorpay (payments)
- GitHub (repo events)
- Vercel (deployments)
- HubSpot (CRM)
- Todoist (tasks)
- Notion (pages/databases)
- Asana (projects)
- AI Relay (custom)

**Features:**
- Generic signature verification
- Provider-specific event parsing
- Stores in `webhooks` table
- Creates `interactions` for AI search
- Logs to `activities` table

**Example (GitHub):**
\`\`\`bash
curl -X POST https://webhooks.integratewise.online/api/webhooks/github \
  -H "x-hub-signature-256: sha256=abc123..." \
  -d '{"action":"opened","pull_request":{"title":"Add feature"}}'
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "id": "webhook-uuid",
  "provider": "github",
  "event_type": "opened",
  "signature_valid": true
}
\`\`\`

---

### **4. Discord Webhook** ✅
**File:** `app/api/webhooks/discord/route.ts`  
**Endpoint:** `POST /api/webhooks/discord`

**Features:**
- Handles Discord interactions
- Verifies Ed25519 signatures
- Responds to PING (type 1)
- Stores interactions in `interactions` table

---

### **5. HubSpot Webhook** ✅
**File:** `app/api/webhooks/hubspot/route.ts`  
**Endpoint:** `POST /api/webhooks/hubspot`

**Features:**
- HubSpot CRM events
- Contact/deal/company updates
- Signature verification
- Stores in webhooks + interactions

---

### **6. Asana Webhook** ✅
**File:** `app/api/webhooks/asana/route.ts`  
**Endpoint:** `POST /api/webhooks/asana`

**Features:**
- Project/task updates
- Handles handshake verification
- Signature verification (HMAC-SHA256)
- Stores events + activities

---

### **7. Health Check** ✅
**File:** `app/api/webhooks/health/route.ts`  
**Endpoint:** `GET /api/webhooks/health`

**Response:**
\`\`\`json
{
  "status": "ok",
  "timestamp": "2026-01-05T15:30:00.000Z",
  "worker": "integratewise-webhooks-next",
  "supported_providers": [
    "razorpay", "stripe", "github", "vercel",
    "todoist", "notion", "ai-relay", "slack",
    "discord", "hubspot", "asana"
  ]
}
\`\`\`

---

## 🗄️ Database Schema

### **`webhooks` Table**
Stores all incoming webhook events:
\`\`\`typescript
{
  id: uuid,
  provider: string,          // 'slack', 'github', etc.
  event_type: string,        // 'message', 'push', etc.
  event_id: string,          // Original event ID
  payload: jsonb,            // Full webhook payload
  signature_valid: boolean,  // Signature verification result
  metadata: jsonb,           // Headers, IP, etc.
  created_at: timestamp
}
\`\`\`

### **`interactions` Table**
Stores webhook data for AI search:
\`\`\`typescript
{
  id: uuid,
  source: string,            // 'webhook:slack'
  title: string,             // 'slack - message'
  content: text,             // JSON payload as text
  source_url: string,        // Webhook URL
  metadata: jsonb,           // webhook_id, event_type
  created_at: timestamp
}
\`\`\`

### **`activities` Table**
Activity feed for UI:
\`\`\`typescript
{
  id: uuid,
  activity_type: string,     // 'webhook_received'
  title: string,             // 'Webhook received from slack'
  description: string,       // 'Event: message'
  icon: string,              // 'Webhook'
  color: string,             // 'orange'
  related_entity_type: string,
  related_entity_id: uuid,
  actor_name: string,
  metadata: jsonb,
  created_at: timestamp
}
\`\`\`

### **`brainstorm_sessions` Table**
Brainstorming layer data:
\`\`\`typescript
{
  id: uuid,
  title: string,
  description: string,
  context: text,
  participants: text[],
  session_type: string,      // 'strategy', 'general', etc.
  source: string,            // 'webhooks.integratewise.online'
  source_url: string,
  metadata: jsonb,
  status: string,            // 'active', 'completed'
  created_at: timestamp
}
\`\`\`

### **`chat_messages` Table**
Slack/Discord messages:
\`\`\`typescript
{
  id: uuid,
  platform: string,          // 'slack', 'discord'
  platform_id: string,       // Message ID from platform
  channel_id: string,
  team_id: string,
  user_id: string,
  content: text,
  thread_id: string,
  is_bot: boolean,
  metadata: jsonb,
  sent_at: timestamp,
  created_at: timestamp
}
\`\`\`

---

## 🔐 Environment Variables (Required)

**For Signature Verification:**
\`\`\`bash
# Slack
SLACK_SIGNING_SECRET=your_slack_secret

# Razorpay
RAZORPAY_WEBHOOK_SECRET=your_razorpay_secret

# GitHub
GITHUB_WEBHOOK_SECRET=your_github_secret

# Vercel
VERCEL_WEBHOOK_SECRET=your_vercel_secret

# HubSpot
HUBSPOT_WEBHOOK_SECRET=your_hubspot_secret

# Asana
ASANA_WEBHOOK_SECRET=your_asana_secret

# AI Relay (custom)
AI_RELAY_WEBHOOK_SECRET=your_custom_secret

# Supabase (for storage)
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_ROLE_KEY=xxx
\`\`\`

---

## 🧪 Testing Active Webhooks

### **Test Slack Webhook:**
\`\`\`bash
curl -X POST https://webhooks.integratewise.online/api/webhooks/slack \
  -H "Content-Type: application/json" \
  -H "x-slack-signature: t=1234567890,v1=abc123" \
  -H "x-slack-request-timestamp: 1234567890" \
  -d '{
    "type": "event_callback",
    "event": {
      "type": "message",
      "user": "U12345",
      "text": "Test message",
      "channel": "C12345",
      "ts": "1234567890.000100"
    },
    "team_id": "T12345"
  }'
\`\`\`

### **Test Brainstorm Webhook:**
\`\`\`bash
curl -X POST https://webhooks.integratewise.online/api/webhooks/brainstorm \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Brainstorm Session",
    "description": "Testing webhook integration",
    "content": "This is a test brainstorming session from curl",
    "participants": ["Test User"],
    "session_type": "test",
    "metadata": {"source": "curl-test"}
  }'
\`\`\`

### **Test GitHub Webhook:**
\`\`\`bash
curl -X POST https://webhooks.integratewise.online/api/webhooks/github \
  -H "Content-Type: application/json" \
  -H "x-hub-signature-256: sha256=abc123..." \
  -d '{
    "action": "opened",
    "pull_request": {
      "title": "Add new feature",
      "number": 42
    }
  }'
\`\`\`

### **Check Health:**
\`\`\`bash
curl https://webhooks.integratewise.online/api/webhooks/health
\`\`\`

---

## 📈 Monitoring

### **View Webhook Logs (Supabase):**
\`\`\`sql
-- Recent webhooks
SELECT 
  provider, 
  event_type, 
  signature_valid, 
  created_at 
FROM webhooks 
ORDER BY created_at DESC 
LIMIT 100;

-- Webhooks by provider
SELECT 
  provider, 
  COUNT(*) as count, 
  COUNT(*) FILTER (WHERE signature_valid = true) as valid_count
FROM webhooks 
GROUP BY provider;

-- Recent brainstorm sessions
SELECT 
  title, 
  session_type, 
  source, 
  created_at 
FROM brainstorm_sessions 
ORDER BY created_at DESC 
LIMIT 20;

-- Recent activities
SELECT 
  activity_type, 
  title, 
  actor_name, 
  created_at 
FROM activities 
ORDER BY created_at DESC 
LIMIT 50;
\`\`\`

---

## 🔄 Webhook Flow (Current System)

\`\`\`
1. External Service (Slack, GitHub, etc.)
   ↓ HTTP POST
   
2. Next.js API Route (/api/webhooks/*)
   ├─ Verify signature (if configured)
   ├─ Parse payload
   ├─ Store in webhooks table
   ├─ Create interaction (for AI search)
   ├─ Create activity (for UI feed)
   └─ Trigger async processing (if needed)
   
3. Supabase Database
   ├─ webhooks table (all events)
   ├─ interactions table (AI search)
   ├─ activities table (activity feed)
   ├─ brainstorm_sessions (if brainstorm webhook)
   └─ chat_messages (if Slack/Discord message)
   
4. Frontend UI (IntegrationWise-OS)
   ├─ Dashboard shows recent activities
   ├─ Brainstorming page shows sessions
   ├─ AI can search interactions
   └─ Real-time updates via Supabase subscriptions
\`\`\`

---

## 🎯 Key Differences: Next.js vs Cloudflare Workers

| Feature | Next.js (ACTIVE) | Cloudflare Workers (READY) |
|---------|------------------|----------------------------|
| **Deployment** | ✅ Live at webhooks.integratewise.online | ⏳ Code ready, not deployed |
| **Location** | apps/integrationwise-os/app/api/webhooks/ | apps/integratewise-webhooks/ |
| **Runtime** | Node.js (Next.js) | V8 (Cloudflare Edge) |
| **Storage** | Supabase Postgres | Would use Neon Postgres |
| **Idempotency** | Not implemented | ✅ Cloudflare KV |
| **Event Format** | Direct to Supabase | SPINE normalization |
| **Edge Locations** | Vercel Edge (limited) | Cloudflare (300+ locations) |
| **Cold Start** | ~200-500ms | ~0ms (instant) |
| **Cost** | Vercel function minutes | Cloudflare Workers (cheaper) |

---

## 💡 Why You Have Two Systems

### **Current System (Next.js):**
- ✅ Already deployed and working
- ✅ Integrated with Supabase
- ✅ Part of main application
- ✅ Easy to develop and test
- ❌ Slower (cold starts)
- ❌ No idempotency
- ❌ Single region (not edge)

### **Cloudflare Workers (Future):**
- ✅ Ultra-fast (edge, no cold starts)
- ✅ Idempotency built-in (KV)
- ✅ Global edge network
- ✅ SPINE normalization
- ✅ Cheaper at scale
- ❌ Not yet deployed
- ❌ Requires migration

---

## 🚀 Migration Strategy (When Ready)

### **Phase 1: Keep Current System**
- Continue using Next.js webhooks (ACTIVE)
- Monitor performance and reliability
- Gather metrics

### **Phase 2: Deploy Workers in Parallel**
- Deploy Cloudflare Workers to `webhooks.integratewise.co`
- Route specific providers to Workers (e.g., high-volume Slack)
- Compare performance

### **Phase 3: Gradual Migration**
- Migrate one provider at a time
- Update external webhook URLs
- Monitor for issues

### **Phase 4: Complete Migration**
- All providers on Cloudflare Workers
- Deprecate Next.js webhook routes
- Keep as fallback

---

## 📝 Summary

### **What's Live Right Now:**
✅ **7 active webhook endpoints** in Next.js  
✅ **8+ provider integrations** (Slack, GitHub, HubSpot, etc.)  
✅ **Signature verification** for secure webhooks  
✅ **Supabase storage** (webhooks, interactions, activities)  
✅ **Brainstorming layer** webhook integration  
✅ **Activity feed** for UI  
✅ **AI-searchable interactions**  

### **What's Ready But Not Deployed:**
⏳ Cloudflare Workers webhook receiver  
⏳ SPINE event normalization  
⏳ Idempotency (KV storage)  
⏳ Core Engine (Node.js)  

### **Recommendation:**
**Keep using the current Next.js system!** It's working, deployed, and integrated with your stack. Only migrate to Cloudflare Workers if you need:
- Ultra-low latency (< 50ms)
- Global edge distribution
- High volume (millions of webhooks)
- Built-in idempotency

---

**Generated:** January 5, 2026  
**Status:** 🟢 LIVE & DOCUMENTED  
**Webhook URL:** `https://webhooks.integratewise.online`
