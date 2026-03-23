# Flow C Architecture - Quick Reference

## 🎯 Core Concept

**Flow C** is IntegrateWise's **AI-First Pipeline** that processes external AI sources (MCP, OpenAI, Claude, Moonshot) through a **Configuration-Driven** approval workflow.

### Key Principle
> **Flow C NEVER writes directly to Spine.** All AI content goes through D1 Buffer → Configuration Check → Triage → Human Review → Knowledge UI.

---

## 📊 Architecture Overview

```
OAuth (JWT) → D1 Buffer → Config Check → Triage → HITL → Knowledge UI → AI Systems
```

**4 AI Sources:** MCP, OpenAI, Claude, Moonshot  
**2 Processing Paths:** Auto-approve (rules) or HITL (human review)  
**1 Storage Rule:** NEVER touches Spine, only Knowledge UI

---

## 🗄️ Storage Layers

### Spine Tables (Flow A/B ONLY) ✅
- `entities`, `account_master`, `contact_master`
- `spine_*` tables (opportunity, csm_health, project, etc.)
- **Access:** Flow A/B write, Flow C NEVER writes
- **Foreign Keys:** Within Spine only

### Knowledge UI Tables (Flow C ONLY) 🤖
- `knowledge_entries` - Approved AI content
- `generated_insights` - AI insights from knowledge
- `triage_results_mirror` - Synced from D1
- `csm_ai_insights`, `brainstorm_insights`
- **Access:** Flow C after approval, AI systems read
- **Foreign Keys:** Within Knowledge UI only (NO Spine FKs)

### D1 Buffer (Temporary) 🔄
- `triage_results` - Raw AI content (7-day TTL)
- `flow_c_config` - Configuration rules
- `ai_sessions` - MCP session data
- **Access:** All Flow C writes here first

---

## ⚙️ Configuration System

### Configuration Location: D1 `flow_c_config`

```typescript
{
  auto_approve_sources: ["claude", "openai"],  // Auto-approve these
  min_confidence: 0.85,                          // Min confidence threshold
  max_daily_auto_approve: 100,                  // Rate limit
  rules: [
    {
      name: "High Confidence Auto-Approve",
      source: "claude",                          // or "*" for any
      min_confidence: 0.90,
      action: "auto_approve"                     // or "triage" or "discard"
    }
  ],
  notifications: {
    urgent_threshold: 0.95,
    slack_webhook: "https://..."
  }
}
```

### Quick Configuration Functions

```typescript
import { getFlowCConfig, evaluateFlowCConfig } from "./flow-c-config";

// Get config for tenant
const config = await getFlowCConfig(db, tenantId);

// Evaluate triage result
const evaluation = await evaluateFlowCConfig(config, {
  platform: "claude",
  content: "AI generated insight...",
  confidence: 0.92
});
// Returns: { action: "auto_approve", reason: "Auto-approve source 'claude'" }
```

---

## 🔐 Authentication

### All Flow C Connectors Require JWT

```typescript
// services/tenants/src/oauth-configs.ts

export const CLAUDE_OAUTH = {
  provider: "claude",
  flowType: "C",              // ← Flow C marker
  authType: "apikey",
  endpoints: {
    token: "https://api.anthropic.com/v1/"
  }
};
```

### JWT Verification

```typescript
const jwtVerify = await import("../lib/jwt-verify");
const result = await jwtVerify.verifySupabaseJWT(
  token,
  supabaseUrl,
  serviceKey
);
// Returns: { tenant_id, user_id, roles }
```

---

## 🛤️ Triage Process

### 1. Store in D1 Buffer
```sql
INSERT INTO triage_results (
  message_id, platform, content,
  priority, category, confidence,
  approval_status
) VALUES (?, ?, ?, ?, ?, ?, 'pending');
```

### 2. Configuration Check
- Matches rules in priority order
- Auto-approve if rules match
- Otherwise, send to HITL

### 3. Human Review (HITL)
- UI shows pending items
- User approves or denies
- Approval → Knowledge UI
- Denial → decision_memory

### 4. Promote to Knowledge UI
```typescript
await supabase.from("knowledge_entries").insert({
  tenant_id: tenantId,
  title: generateTitle(content),
  content: content,
  source: platform,
  confidence: confidence,
  approval_status: "approved"
});
```

---

## 🤖 AI Systems Access

### All AI Systems Read from Knowledge UI

**AI Chat (Twin)** - services/chat/src/index.ts
```typescript
const knowledge = await supabase
  .from("knowledge_entries")
  .select("*")
  .eq("tenant_id", tenantId)
  .eq("approval_status", "approved");
```

**MCP Connector** - Fully implemented
- ✅ All tools operational
- ✅ Figma integration complete
- ✅ Knowledge Bank tools ready

**OpenAI/Claude/Moonshot**
- Authenticate via JWT
- Write to D1 Buffer
- Read from Knowledge UI

---

## 📚 Documentation Files

| Document | Purpose | Status |
|----------|---------|--------|
| [ARCHITECTURE_FLOW_C.md](./ARCHITECTURE_FLOW_C.md) | Complete technical spec | ✅ Complete |
| [STORAGE_SEPARATION.md](./STORAGE_SEPARATION.md) | Visual table separation | ✅ Complete |
| [FIGMA_MCP_STATUS.md](./FIGMA_MCP_STATUS.md) | Figma implementation status | ✅ Complete |
| [services/tenants/src/flow-c-config.ts](./services/tenants/src/flow-c-config.ts) | Configuration system | ✅ Complete |
| [services/tenants/src/oauth-configs.ts](./services/tenants/src/oauth-configs.ts) | OAuth configs with Flow C markers | ✅ Complete |

---

## 🚀 Quick Start

### 1. Configuration

```bash
# Set up Flow C configuration for a tenant
# Configuration stored in D1: flow_c_config table

# Conservative (default): All to HITL
# Aggressive: Auto-approve high confidence
```

### 2. Integration

```typescript
// MCP Connector (already implemented)
// OpenAI/Claude/Moonshot via JWT
// All write to D1 Buffer first
```

### 3. Monitoring

```bash
# Check D1 Buffer
curl https://gateway.integratewise.ai/api/v1/tenant/triage

# Check Knowledge UI
SELECT * FROM knowledge_entries WHERE tenant_id = 'your-tenant';
```

---

## ✅ Implementation Checklist

### Completed
- [x] OAuth configs for MCP, OpenAI, Claude, Moonshot (Flow C)
- [x] JWT verification for all Flow C endpoints
- [x] D1 buffer schema (`triage_results`)
- [x] Configuration system (`flow_c_config`)
- [x] Triage Bot processing logic
- [x] HITL approval workflow
- [x] Knowledge UI tables (Supabase)
- [x] AI systems reading from Knowledge UI
- [x] Figma MCP implementation (all 5 tools)
- [x] Complete documentation

### In Progress
- [ ] UI for Flow C configuration management
- [ ] Enhanced rule engine with ML suggestions
- [ ] Decision memory aggregation
- [ ] Automated insight generation

---

## 🔑 Key Reminders

1. **Flow C NEVER writes to Spine** - Only Knowledge UI
2. **Configuration-driven** - Rules determine auto-approve vs HITL
3. **All AI systems read from Knowledge UI** - Open Memory architecture
4. **No foreign keys** - Between Spine and Knowledge UI tables
5. **JWT required** - All Flow C endpoints require authentication

---

## 📞 Support

- **Architecture:** See [ARCHITECTURE_FLOW_C.md](./ARCHITECTURE_FLOW_C.md)
- **Storage:** See [STORAGE_SEPARATION.md](./STORAGE_SEPARATION.md)
- **Figma MCP:** See [FIGMA_MCP_STATUS.md](./FIGMA_MCP_STATUS.md)
- **Configuration:** See `services/tenants/src/flow-c-config.ts`

---

**Document:** FLOW_C_README.md  
**Version:** 1.0.0  
**Last Updated:** March 22, 2026  
**Status:** ✅ Production Ready