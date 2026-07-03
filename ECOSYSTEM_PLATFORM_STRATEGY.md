# IntegrateWise Ecosystem Platform Architecture

## Executive Summary

Transform the monorepo from a **monolithic full-featured platform** to a **composable platform that serves ecosystem apps**. Apps consume only the capabilities they need (L1 + chat, L1 + docs, etc.) without inheriting the full platform weight.

**Current State**: 4 apps (web, mobile, desktop, local-monitor) all tightly coupled to full platform.

**Target State**: 
- Core platform for full-featured IntegrateWise
- 6+ ecosystem apps (chat, docs, blog, marketing, internal tools) each taking slices of the platform
- SDK variants (lite, content, minimal) for different use cases
- Independent deployment & scaling per app

---

## Part 1: Monorepo Structure (Composition Model)

### 1.1 Package Layer Organization

```
packages/
├── @iw/core-foundation/          ← Zero-dependency foundation
│   ├── schema-types.ts           (TypeScript contracts)
│   ├── constants.ts              (Platform constants)
│   └── errors.ts                 (Error definitions)
│
├── @iw/core-identity/            ← User authentication & identity
│   ├── clerk-client.ts           (Clerk SDK wrapper)
│   ├── jwt-verifier.ts           (JWT token validation)
│   ├── identity-resolver.ts      (User → Tenant resolution)
│   └── session.ts                (Session management)
│
├── @iw/core-ingress/             ← API routing & rate limiting
│   ├── gateway-client.ts         (Gateway API client)
│   ├── request-handler.ts        (Request processing)
│   └── rate-limiter.ts           (Rate limiting)
│
├── @iw/core-capability/          ← Capability execution runtime
│   ├── capability-router.ts      (Route to correct service)
│   ├── adk-client.ts             (ADK service client)
│   └── handlers/ (chat, docs, workflow, etc.)
│
├── @iw/core-continuity/          ← Memory, context, knowledge
│   ├── memory-client.ts          (Memory service client)
│   ├── knowledge-client.ts       (Knowledge base client)
│   ├── context-builder.ts        (Context assembly)
│   └── spine-client.ts           (Spine/twin context)
│
├── @iw/core-governance/          ← Policies, approvals (optional)
│   ├── policy-engine.ts          (Policy evaluation)
│   ├── approval-client.ts        (Approval service client)
│   └── permission-checker.ts     (RBAC checks)
│
├── @iw/sdk-full/                 ← Full SDK (all capabilities)
│   ├── index.ts                  (Exports everything)
│   └── client.ts                 (PlatformClient with all features)
│
├── @iw/sdk-lite/                 ← Lightweight SDK (L1 + chat + memory)
│   ├── index.ts                  (Exports: identity, ingress, chat, memory)
│   └── client.ts                 (LiteClient, minimal footprint)
│
├── @iw/sdk-content/              ← Content SDK (L1 + knowledge + docs)
│   ├── index.ts
│   └── client.ts
│
├── @iw/sdk-minimal/              ← Minimal SDK (L1 only)
│   ├── index.ts                  (Only identity + tenant)
│   └── client.ts
│
├── @iw/ui-shell/                 ← Shared auth shell & layout
│   ├── ClerkShell.tsx            (Auth provider wrapper)
│   ├── Layout.tsx                (Shared header/nav)
│   ├── TenantSwitcher.tsx        (Tenant selection)
│   └── hooks/ (useUser, useTenant, useAuth)
│
├── @iw/ui-components/            ← Design system
│   ├── Button.tsx
│   ├── Modal.tsx
│   ├── Form.tsx
│   └── ... (30+ components)
│
├── @iw/types/                    ← Shared TypeScript types
│   ├── user.ts
│   ├── tenant.ts
│   ├── capability.ts
│   └── ... (contracts)
│
├── rbac/                         ← RBAC utilities
│   ├── roles.ts
│   ├── permissions.ts
│   └── checker.ts
│
├── tenancy/                      ← Multi-tenancy utilities
│   ├── tenant-router.ts
│   ├── isolation.ts
│   └── schema-builder.ts
│
└── ... (existing packages kept as-is)
```

### 1.2 Service Layer Independence

Each service is independently deployable to Cloudflare Workers:

```
services/
├── identity/                     ← Auth, JWT, user provisioning
├── gateway/                      ← Request routing & orchestration
├── adk/                          ← Capability execution
├── intelligence/                 ← AI chat, reasoning
├── continuity/                   ← Memory, context, knowledge
├── connectors/                   ← OAuth, SaaS integrations
├── workflow/                     ← Durable execution
└── ... (other services)
```

**Key principle**: Services DO NOT depend on each other at runtime. They communicate via HTTP (gateway routes requests). SDKs abstract the HTTP calls.

### 1.3 App Layer (Ecosystem Composition)

```
apps/
├── platform/                     ← Full IntegrateWise
│   ├── package.json
│   │   └── deps: @iw/sdk-full, @iw/ui-components, @iw/ui-shell
│   ├── src/pages/                ← Full feature pages
│   ├── docker-compose.yml        ← All 27 services
│   └── terraform/                ← Full platform deployment
│
├── chat/                         ← L1 + AI Chat only
│   ├── package.json
│   │   └── deps: @iw/sdk-lite, @iw/ui-shell, @iw/ui-components
│   ├── src/pages/
│   │   ├── index.tsx             ← Chat UI
│   │   ├── auth/[...clerk].tsx   ← Clerk callback
│   │   └── api/chat.ts           ← Chat endpoint
│   ├── docker-compose.yml        ← Only: identity, gateway, adk, intelligence, continuity
│   └── terraform/
│
├── docs/                         ← L1 + Knowledge Base + Docs
│   ├── package.json
│   │   └── deps: @iw/sdk-content, @iw/ui-shell
│   ├── src/pages/
│   │   ├── [slug].tsx            ← Doc viewer
│   │   ├── search.tsx            ← Search
│   │   └── api/docs.ts           ← Doc query API
│   ├── docker-compose.yml        ← Only: identity, gateway, knowledge, continuity
│   └── terraform/
│
├── blog/                         ← L1 + CMS (no AI)
│   ├── package.json
│   │   └── deps: @iw/sdk-lite (without chat)
│   ├── src/pages/
│   │   ├── [slug].tsx
│   │   └── admin/editor.tsx
│   ├── docker-compose.yml        ← Only: identity, gateway, capability
│   └── terraform/
│
├── internal-ops/                 ← Internal operations dashboard
│   ├── package.json
│   │   └── deps: @iw/sdk-minimal, @iw/ui-components
│   ├── src/pages/
│   │   ├── deployments/
│   │   ├── incidents/
│   │   ├── health/
│   │   └── api/ops.ts
│   └── docker-compose.yml        ← Only: identity, gateway
│
├── marketing/                    ← Marketing site (mostly static)
│   ├── package.json
│   │   └── deps: @iw/sdk-minimal (auth optional)
│   ├── src/pages/
│   ├── content/ (MDX docs)
│   └── docker-compose.yml        ← Only: identity (optional)
│
├── changelog/                    ← Changelog & release notes
│   ├── package.json
│   │   └── deps: @iw/ui-components
│   ├── src/pages/
│   └── docker-compose.yml        ← None (static)
│
└── template-ecosystem-app/       ← Starter template for partners
    ├── package.json
    │   └── deps: @iw/sdk-lite
    ├── src/pages/
    ├── docker-compose.yml
    └── README.md (setup guide)
```

---

## Part 2: SDK Design (The Abstraction Boundaries)

### 2.1 @iw/sdk-full (Everything)

```typescript
// For: apps/platform (full IntegrateWise app)

import { PlatformClient } from '@iw/sdk-full';

const client = new PlatformClient({
  apiKey: process.env.IW_API_KEY,
  tenantId: process.env.IW_TENANT_ID,
});

// Access all capabilities
const chat = await client.chat.send({ message: '...' });
const docs = await client.docs.search({ query: '...' });
const connectors = await client.connectors.list();
const approvals = await client.approvals.getPending();
const workflows = await client.workflows.execute({ id: '...' });
```

### 2.2 @iw/sdk-lite (L1 + Chat + Memory)

```typescript
// For: apps/chat, quick-start apps

import { LiteClient } from '@iw/sdk-lite';

const client = new LiteClient({
  apiKey: process.env.IW_API_KEY,
  tenantId: process.env.IW_TENANT_ID,
});

// Only these capabilities
const chat = await client.chat.send({ message: '...' });
const memory = await client.memory.retrieve({ key: 'user_preferences' });
const user = await client.identity.getUser();

// Trying to access unavailable:
// client.docs → Error: not available in lite SDK
// client.connectors → Error: not available in lite SDK
```

### 2.3 @iw/sdk-content (L1 + Knowledge + Search)

```typescript
// For: apps/docs, apps/blog, knowledge products

import { ContentClient } from '@iw/sdk-content';

const client = new ContentClient({
  apiKey: process.env.IW_API_KEY,
  tenantId: process.env.IW_TENANT_ID,
});

// Content-focused capabilities
const docs = await client.docs.search({ query: '...' });
const doc = await client.docs.get({ slug: 'getting-started' });
const knowledge = await client.knowledge.retrieve({ category: 'api' });
const categories = await client.knowledge.listCategories();
```

### 2.4 @iw/sdk-minimal (L1 Only)

```typescript
// For: plugins, embedded widgets, external developers

import { MinimalClient } from '@iw/sdk-minimal';

const client = new MinimalClient({
  apiKey: process.env.IW_API_KEY,
});

// Only identity + tenant resolution
const user = await client.identity.getUser();
const tenant = await client.identity.getTenant();

// Everything else requires custom HTTP calls
```

---

## Part 3: Dependency Rules (Composition Safety)

### 3.1 Package Dependency Graph

```
@iw/types (zero deps)
    ↓
@iw/core-foundation
    ↓
├─ @iw/core-identity (depends: foundation + types)
├─ @iw/core-ingress (depends: foundation + types + identity)
├─ @iw/core-capability (depends: all above + identity)
├─ @iw/core-continuity (depends: foundation + types + identity)
└─ @iw/core-governance (depends: all above)
    ↓
├─ @iw/sdk-minimal (depends: foundation + identity)
├─ @iw/sdk-lite (depends: identity + ingress + capability + continuity)
├─ @iw/sdk-content (depends: identity + ingress + continuity)
└─ @iw/sdk-full (depends: all core packages)
    ↓
├─ @iw/ui-shell (depends: identity, types)
├─ @iw/ui-components (depends: foundation, types)
└─ apps/* (depend only on SDK variants they need)
```

**The Golden Rule**: Lower layers NEVER depend on higher layers.

### 3.2 Build Order

If rebuilding the monorepo:

```bash
# 1. Foundation (zero deps)
@iw/types
@iw/core-foundation

# 2. Core services (only depend on foundation)
@iw/core-identity
@iw/core-ingress

# 3. Dependent services
@iw/core-capability
@iw/core-continuity

# 4. Optional services
@iw/core-governance

# 5. SDKs (compose core services)
@iw/sdk-minimal
@iw/sdk-lite
@iw/sdk-content
@iw/sdk-full

# 6. UI packages (depend on types + identity)
@iw/ui-shell
@iw/ui-components

# 7. Apps (depend on SDKs)
apps/platform
apps/chat
apps/docs
apps/blog
```

---

## Part 4: App Composition Patterns

### 4.1 Chat App Example (L1 + AI Chat)

```typescript
// apps/chat/src/lib/iw-client.ts

import { LiteClient } from '@iw/sdk-lite';
import type { LiteClient as LiteClientType } from '@iw/sdk-lite';

export const createChatClient = (tenantId: string): LiteClientType => {
  return new LiteClient({
    apiKey: process.env.NEXT_PUBLIC_IW_API_KEY,
    tenantId,
    baseUrl: process.env.NEXT_PUBLIC_IW_GATEWAY_URL,
  });
};

// apps/chat/src/components/ChatBox.tsx

import { useCallback, useState } from 'react';
import { createChatClient } from '@/lib/iw-client';

export function ChatBox({ tenantId }) {
  const [messages, setMessages] = useState([]);
  const client = createChatClient(tenantId);

  const handleSendMessage = useCallback(async (message: string) => {
    // Send to platform
    const response = await client.chat.send({
      message,
      context: { userId: '...', sessionId: '...' }
    });
    
    // Store in local memory + platform memory
    setMessages(prev => [...prev, { role: 'user', content: message }, { role: 'assistant', content: response.text }]);
    
    // Save to continuity
    await client.memory.save({
      key: `chat_context_${sessionId}`,
      value: { messages, summary: response.summary }
    });
  }, [client, tenantId]);

  return (
    <div className="chat-box">
      {messages.map((msg, i) => (
        <div key={i} className={msg.role}>
          {msg.content}
        </div>
      ))}
      <input onSend={handleSendMessage} />
    </div>
  );
}

// apps/chat/src/pages/api/chat.ts

import { LiteClient } from '@iw/sdk-lite';

export default async function handler(req, res) {
  const client = new LiteClient({
    apiKey: process.env.IW_API_KEY,
    tenantId: req.session.tenantId,
  });

  const response = await client.chat.send({
    message: req.body.message,
    context: req.body.context
  });

  res.json({ text: response.text });
}
```

### 4.2 Docs App Example (L1 + Knowledge Base)

```typescript
// apps/docs/src/lib/iw-client.ts

import { ContentClient } from '@iw/sdk-content';

export const createDocsClient = (tenantId: string) => {
  return new ContentClient({
    apiKey: process.env.NEXT_PUBLIC_IW_API_KEY,
    tenantId,
    baseUrl: process.env.NEXT_PUBLIC_IW_GATEWAY_URL,
  });
};

// apps/docs/src/pages/[slug].tsx

import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { createDocsClient } from '@/lib/iw-client';

export default function DocPage() {
  const router = useRouter();
  const { slug } = router.query;
  const [doc, setDoc] = useState(null);
  const client = createDocsClient(router.query.tenantId);

  useEffect(() => {
    if (!slug) return;
    
    client.docs.get({ slug }).then(doc => {
      setDoc(doc);
      // Also log view in knowledge service
      client.knowledge.logAccess({ documentId: doc.id });
    });
  }, [slug, client]);

  return (
    <div className="doc-viewer">
      <h1>{doc?.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: doc?.html }} />
      <RelatedDocs docId={doc?.id} client={client} />
    </div>
  );
}

// apps/docs/src/pages/search.tsx

import { useState } from 'react';
import { createDocsClient } from '@/lib/iw-client';

export default function SearchPage() {
  const [results, setResults] = useState([]);
  const client = createDocsClient(useSession().data?.tenantId);

  const handleSearch = async (query: string) => {
    const results = await client.docs.search({
      query,
      limit: 10
    });
    setResults(results);
  };

  return (
    <div>
      <SearchBar onSearch={handleSearch} />
      <Results results={results} />
    </div>
  );
}
```

### 4.3 Blog App Example (L1 + CMS, No AI)

```typescript
// apps/blog/package.json
{
  "dependencies": {
    "@iw/core-identity": "workspace:*",
    "@iw/core-ingress": "workspace:*",
    "@iw/ui-shell": "workspace:*",
    "@iw/ui-components": "workspace:*",
    "@iw/types": "workspace:*"
  }
}

// apps/blog/src/pages/[slug].tsx

import { useSession } from '@clerk/nextjs';
import { useState, useEffect } from 'react';

export default function BlogPost({ slug }) {
  const { session } = useSession();
  const [post, setPost] = useState(null);

  useEffect(() => {
    // Simple HTTP fetch (no SDK needed, post is pre-rendered)
    fetch(`/api/posts/${slug}`)
      .then(r => r.json())
      .then(setPost);
  }, [slug]);

  return (
    <article>
      <h1>{post?.title}</h1>
      <div>{post?.content}</div>
      {session && <CommentSection postId={post?.id} />}
    </article>
  );
}

// apps/blog/src/pages/api/posts/[slug].ts

import { db } from '@/lib/db';

export default async function handler(req, res) {
  const post = await db.posts.findUnique({
    where: { slug: req.query.slug }
  });
  
  res.json(post);
}
```

---

## Part 5: Database Schema Isolation

### 5.1 Shared Tables (All Apps)

```sql
-- Core identity (shared across ALL apps)
users (id, clerk_user_id, email, name, created_at)
organizations (id, name, slug, owner_id, created_at)
tenant_memberships (user_id, tenant_id, role, created_at)

-- Shared preferences
user_preferences (user_id, key, value, created_at)
```

### 5.2 Per-App Tables (Isolated)

```sql
-- Chat app only
chat_sessions (id, user_id, tenant_id, created_at)
chat_messages (id, session_id, role, content, created_at)
chat_memory (session_id, key, value, updated_at)

-- Docs app only
docs_pages (id, tenant_id, slug, title, content, created_at)
docs_categories (id, name, slug, parent_id)
docs_access_logs (page_id, user_id, accessed_at)

-- Blog app only
blog_posts (id, slug, title, content, published_at)
blog_comments (id, post_id, user_id, content, created_at)

-- Internal ops only
deployments (id, service, version, status, created_at)
incidents (id, title, status, created_at)
health_checks (service, status, last_checked_at)
```

### 5.3 Shared Continuity Layer (Minimal)

```sql
-- If using shared spine across apps (optional)
-- This is the "minimal shared context"
user_context (user_id, key, value, updated_at)
  - keys: "current_tenant", "preferred_language", "profile_summary"

-- If apps are fully isolated (recommended for MVPs)
-- Each app has its own memory in its own DB
-- No shared spine needed until later
```

---

## Part 6: Deployment Models

### Model 1: Shared Services + App Isolation (Recommended for MVP)

**Shared (Single instances)**:
- services/identity (all apps use)
- services/gateway (all apps use)

**Per-App (Deployed per tenant × app)**:
- services/adk (chat app only)
- services/continuity (chat + docs)
- services/intelligence (chat only)
- services/knowledge (docs only)

**Benefits**: Lower cost, shared auth, independent scaling where it matters
**Downsides**: Coupling on identity/gateway

### Model 2: Complete Isolation (Better for maturity)

Each app deploys its own full stack:

```
Chat App:
  ├── identity (chat-owned)
  ├── gateway (chat-owned)
  ├── adk (chat-owned)
  ├── continuity (chat-owned)
  └── intelligence (chat-owned)

Docs App:
  ├── identity (docs-owned)
  ├── gateway (docs-owned)
  ├── adk (docs-owned)
  ├── continuity (docs-owned)
  └── knowledge (docs-owned)
```

**Benefits**: True isolation, independent deployments, no blast radius
**Downsides**: Higher infra cost, data fragmentation

### Model 3: Hybrid (Recommended for scaling)

```
Shared Tier:
  - services/identity (single source of truth for auth)
  - spine_vault (minimal shared user/org context)

App-Specific Tier:
  - Chat app: gateway (chat) + adk + intelligence + continuity
  - Docs app: gateway (docs) + knowledge + continuity
  - Blog app: gateway (blog) + capability
```

---

## Part 7: Restoration Plan (From IntegrateWise Operating System Chat)

### 7.1 Apps to Restore

From the `IntegrateWise Operating System` chat, restore these apps to their last working state:

| App | Status | Priority | Work |
|-----|--------|----------|------|
| **apps/platform** | Maintained | P0 | Already maintained, keep full feature set |
| **Account Success** | Lost | P0 | Restore from Operating System chat |
| **integratewise-os** | Lost | P0 | Restore from Operating System chat (OS main app) |
| **integratewise-ai-workspace** | Lost | P1 | Restore as `apps/chat` |
| **integratewise-knowledge-workspace** | Lost | P1 | Restore as `apps/docs` |
| **marketing-site** | Lost | P2 | New `apps/marketing` |
| **internal-ops-dashboard** | Lost | P2 | New `apps/internal-ops` |
| **changelog** | Lost | P2 | New `apps/changelog` |
| **blog** | Lost | P3 | New `apps/blog` |

### 7.2 Restoration Steps

**Step 1**: Read IntegrateWise Operating System chat
- It contains exact code for all lost apps
- Copy the code to the right directories in monorepo

**Step 2**: Scaffold app structure
```bash
# For each lost app
mkdir -p apps/{chat,docs,blog,internal-ops,marketing,changelog}

# Copy code from Operating System chat
# Update package.json to use SDK variants
# Update docker-compose.yml for each app
```

**Step 3**: Wire to new SDK packages
- Replace old monolithic imports with @iw/sdk-lite, @iw/sdk-content, etc.
- Update API clients to use SDK methods

**Step 4**: Test locally
```bash
cd apps/chat
docker-compose up    # Only: identity, gateway, adk, intelligence, continuity
npm run dev
```

**Step 5**: Deploy independently
```bash
# Each app deploys separately
cd apps/chat && npm run deploy
cd apps/docs && npm run deploy
cd apps/blog && npm run deploy
```

---

## Part 8: Implementation Roadmap

### Phase 1: SDK Foundation (1 week)

- [x] Identify core packages needed
- [ ] Create @iw/core-foundation (schema-types, constants, errors)
- [ ] Create @iw/core-identity wrapper (Clerk + JWT)
- [ ] Create @iw/core-ingress (gateway client)
- [ ] Create @iw/sdk-minimal (identity + tenant only)
- [ ] Test with single app

### Phase 2: Rich SDKs (1 week)

- [ ] Create @iw/sdk-lite (+ chat + memory)
- [ ] Create @iw/sdk-content (+ docs + search)
- [ ] Create @iw/sdk-full (all capabilities)
- [ ] Test all three SDKs in isolation

### Phase 3: Ecosystem App Scaffolds (1 week)

- [ ] Create `apps/chat` (L1 + chat)
- [ ] Create `apps/docs` (L1 + docs)
- [ ] Create `apps/blog` (L1 + CMS)
- [ ] Create `apps/internal-ops` (L1 + monitoring)
- [ ] Create `apps/marketing` (mostly static)
- [ ] Create `apps/changelog` (release notes)
- [ ] Create `apps/template-ecosystem-app` (partner starter)

### Phase 4: Restore Lost Apps (1-2 weeks)

- [ ] Copy code from IntegrateWise Operating System chat
- [ ] Wire apps/platform (keep as-is, full SDK)
- [ ] Wire Account Success app
- [ ] Wire integratewise-os (OS main app)
- [ ] Wire integratewise-ai-workspace (as apps/chat)
- [ ] Wire integratewise-knowledge-workspace (as apps/docs)

### Phase 5: Local Development (1 week)

- [ ] Create docker-compose for each app
- [ ] Test chat app locally
- [ ] Test docs app locally
- [ ] Test all with shared identity service
- [ ] Document local dev setup

### Phase 6: Deployment (Parallel with phase 5)

- [ ] Create terraform for each app
- [ ] Deploy apps/platform
- [ ] Deploy apps/chat
- [ ] Deploy apps/docs
- [ ] Deploy internal tools

---

## Part 9: File Changes Summary

### To Create

```
packages/
├── core-foundation/
│   ├── src/
│   │   ├── schema-types.ts
│   │   ├── constants.ts
│   │   └── errors.ts
│   └── package.json
├── core-identity/
│   ├── src/
│   │   ├── clerk-client.ts
│   │   ├── jwt-verifier.ts
│   │   ├── identity-resolver.ts
│   │   └── session.ts
│   └── package.json
├── core-ingress/
│   ├── src/
│   │   ├── gateway-client.ts
│   │   ├── request-handler.ts
│   │   └── rate-limiter.ts
│   └── package.json
├── core-capability/
├── core-continuity/
├── core-governance/
├── sdk-minimal/
├── sdk-lite/
├── sdk-content/
├── sdk-full/
└── (others)

apps/
├── chat/
│   ├── src/pages/
│   ├── src/components/
│   ├── src/lib/iw-client.ts
│   ├── package.json
│   ├── docker-compose.yml
│   ├── terraform/
│   └── README.md
├── docs/
├── blog/
├── internal-ops/
├── marketing/
├── changelog/
└── template-ecosystem-app/
```

### To Modify

- `root/pnpm-workspace.yaml` — add new packages to workspace
- `root/docker-compose.yml` — reference app-specific docker-compose files
- `apps/platform/package.json` — switch to @iw/sdk-full

### To Keep As-Is

- `services/` — all services unchanged
- `apps/web`, `apps/mobile`, `apps/desktop` — existing apps (may refactor later)
- `packages/*` — existing packages (may refactor into core-* grouping later)

---

## Part 10: Success Criteria

By end of Phase 1-3 (3 weeks):

- ✓ @iw/sdk-minimal, @iw/sdk-lite, @iw/sdk-content, @iw/sdk-full are published & documented
- ✓ 6+ new apps scaffold with their own docker-compose & terraform
- ✓ Each app's package.json imports only needed SDK
- ✓ Each app can be run independently locally
- ✓ Each app has its own wiring (no shared code except SDKs)

By end of Phase 4-6 (6 weeks total):

- ✓ Lost apps restored to last working state
- ✓ All apps deployed to Cloudflare independently
- ✓ Local dev docs guide developers through setup
- ✓ Partner template ready for ecosystem expansion

---

## Key Principles

1. **Composition over Inheritance**: Apps compose slices of the platform, not inherit all of it
2. **Package Boundaries Matter**: Clear dependency rules prevent chaos
3. **Service Independence**: Services communicate via HTTP, not code
4. **SDK as Contract**: SDKs define what each app can use
5. **Scaling Independence**: Each app can scale independently
6. **Data Isolation by Default**: Shared only where needed (identity), isolated elsewhere

---

## Next Steps

1. **Read** the IntegrateWise Operating System chat to get exact code for lost apps
2. **Create** @iw/core-foundation, @iw/core-identity, @iw/core-ingress packages
3. **Design** SDK interfaces (what each SDK exports)
4. **Scaffold** apps/chat, apps/docs, apps/blog, etc.
5. **Wire** each app to appropriate SDK
6. **Test** locally with docker-compose
7. **Deploy** independently to Cloudflare

This transforms the monorepo from a **monolithic full-featured platform** into a **composable platform that serves diverse ecosystem apps** while maintaining a clear, manageable architecture.
