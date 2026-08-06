# IntegrateWise Monorepo - Complete Summary

**Last Updated**: August 6, 2026  
**Status**: Production Ready ✅

---

## Quick Overview

IntegrateWise operates a comprehensive **pnpm-based monorepo** with:

- **9 Applications** (Web, Desktop, Mobile, Admin consoles)
- **45+ Shared Packages** (Libraries, SDKs, utilities)
- **30+ Microservices** (Cloudflare Workers-based)
- **50+ SaaS Integrations** (Pre-built connectors)

**Total**: 84 workspace projects organized in 3 primary layers

---

## Directory Structure

```
integratewise-live/
│
├── apps/                          # 9 User-facing applications
│   ├── platform/                  # Main dashboard (Next.js 16)
│   ├── web/                       # Marketing site
│   ├── marketing/                 # Campaign management
│   ├── desktop/                   # Electron app
│   ├── mobile/                    # React Native
│   ├── one-access/                # SSO management
│   ├── workspace/                 # Team collaboration
│   ├── platform-console/          # Admin dashboard
│   └── portfolio/                 # Showcase site
│
├── packages/                      # 45+ Shared libraries
│   ├── core/                      # Business logic kernel
│   ├── api/                       # API client & types
│   ├── db/                        # Database abstractions
│   ├── auth/                      # Auth.js integration
│   ├── connectors/                # Integration framework
│   ├── design-system/             # shadcn/ui components
│   ├── ui/                        # UI component library
│   ├── types/                     # Global TypeScript types
│   ├── config/                    # Shared configuration
│   ├── rbac/                      # Role-based access control
│   ├── tenancy/                   # Multi-tenancy support
│   ├── webhooks/                  # Webhook management
│   ├── spine-schema/              # SPINE data schema
│   ├── spine-entities/            # Entity models
│   ├── projection-engine/         # Query projection
│   ├── orchestrator/              # Workflow engine
│   ├── normalizer/                # Data normalization
│   ├── omni-router/               # Request routing
│   ├── hermes-spine-memory/       # AI memory layer
│   ├── model-gateway/             # LLM gateway
│   ├── knowledge-bank-ui/         # Knowledge base UI
│   ├── coda-pack/                 # Coda integration
│   ├── adk/                       # Adapter Development Kit
│   ├── adapters/                  # Adapter implementations
│   ├── accelerators/              # Performance optimizations
│   ├── bootstrap/                 # Initialization
│   ├── loader/                    # Module loading
│   ├── gateway-sdk/               # Gateway client SDK
│   ├── sdk/                       # External SDK
│   ├── lib/                       # Utility library
│   ├── integration-tests/         # E2E tests
│   ├── contracts/                 # Shared contracts
│   └── ...16 more packages        # Additional utilities
│
├── services/                      # 30+ Microservices
│   ├── gateway/                   # API Gateway (Hono)
│   ├── spine/                     # Data spine (PostgreSQL)
│   ├── pipeline/                  # ETL pipeline
│   ├── intelligence/              # AI operations
│   ├── hermes/                    # Event queue
│   ├── connector/                 # Primary connector
│   ├── connector-sync/            # Sync orchestration
│   ├── admin/                     # Admin API
│   ├── auth/                      # Auth service
│   ├── billing/                   # Billing service
│   ├── agent-registry/            # AI agent registry
│   ├── continuity/                # Disaster recovery
│   ├── knowledge/                 # Knowledge base
│   ├── webhook-ingress/           # Webhook handler
│   ├── workflow/                  # Workflow engine
│   ├── telemetry/                 # Analytics
│   ├── vercel-mcp/                # Vercel integration
│   ├── mcp-connector/             # MCP protocol
│   ├── ...11 more services        # Additional services
│
├── configs/                       # Configuration templates
├── contracts/                     # Shared type definitions
├── docs/                          # Documentation
├── scripts/                       # Build & deployment
└── package.json                   # Workspace root
```

---

## Layer-by-Layer Breakdown

### **Layer 1: Applications** 🖥️

These are consumer-facing apps served to end users:

#### **Platform** (Core Product)
- **Tech**: Next.js 16, React 18, TypeScript, Tailwind CSS
- **Port**: 3002
- **Entry Point**: `apps/platform/app/page.tsx`
- **Purpose**: Main workspace, dashboard, data management
- **Dependencies**: 
  - @integratewise/config
  - @integratewise/connectors
  - swr (data fetching)
  - lucide-react (icons)

#### **Web** (Public Marketing)
- **Tech**: Next.js with SSG/SSR
- **Purpose**: Marketing, documentation, blog
- **SEO**: Optimized for search engines
- **Content**: Integration guides, tutorials, case studies

#### **Desktop** (Electron)
- **Tech**: Electron + React
- **Purpose**: Cross-platform desktop app
- **Features**: Offline-first, system tray, file sync

#### **Mobile** (React Native)
- **Tech**: React Native + Expo
- **Purpose**: iOS and Android apps
- **Distribution**: App Store, Google Play

#### **One-Access** (SSO Hub)
- **Purpose**: Centralized authentication
- **Features**: OAuth setup, SAML config, user access
- **Integrations**: Auth.js, multiple OAuth providers

#### **Workspace** (Team Collaboration)
- **Tech**: React-based collaboration UI
- **Purpose**: Team communication, project management
- **Integrations**: Slack, Teams, Discord

#### **Platform-Console** (Admin)
- **Purpose**: System administration
- **Features**: User management, system monitoring, audit logs

#### **Marketing** (Campaigns)
- **Purpose**: Marketing automation
- **Tools**: Email campaigns, customer communication

#### **Portfolio** (Showcase)
- **Purpose**: Case studies, success stories
- **Content**: Customer testimonials, integrations showcase

---

### **Layer 2: Packages** 📦

Shared libraries used across multiple applications and services:

#### **Core Packages**
| Package | Purpose | Key Files |
|---------|---------|-----------|
| **core** | Business logic, utilities | `packages/core/src/` |
| **types** | Global TypeScript definitions | `packages/types/src/` |
| **api** | API client, HTTP utilities | `packages/api/src/` |
| **config** | Shared configuration | `packages/config/src/` |
| **lib** | Utility functions | `packages/lib/src/` |

#### **Data & Schema Packages**
| Package | Purpose | Key Files |
|---------|---------|-----------|
| **db** | PostgreSQL abstraction | `packages/db/src/` |
| **spine-schema** | SPINE schema registry | `packages/spine-schema/src/` |
| **spine-entities** | Entity definitions | `packages/spine-entities/src/` |
| **spine-network** | Network topology | `packages/spine-network/src/` |
| **projection-engine** | Query projections | `packages/projection-engine/src/` |
| **normalizer** | Data normalization | `packages/normalizer/src/` |

#### **Authentication & Security**
| Package | Purpose | Tech |
|---------|---------|------|
| **auth** | Auth.js integration | Auth.js, JWT |
| **rbac** | Role-based access control | Policies, roles |
| **tenancy** | Multi-tenant isolation | Database scoping |

#### **Integration Framework**
| Package | Purpose | Connectors |
|---------|---------|-----------|
| **connectors** | 50+ SaaS connectors | See integration list |
| **connector-contracts** | Connector interface types | TypeScript |
| **connector-utils** | Helper utilities | Common patterns |
| **provider-base** | Base provider class | Inheritance |
| **coda-pack** | Coda pack builder | Coda SDK |

#### **AI & Knowledge**
| Package | Purpose | Technology |
|---------|---------|-----------|
| **hermes-spine-memory** | AI memory layer | OpenAI embeddings, Vector DB |
| **model-gateway** | LLM abstraction | OpenAI, Anthropic, Google |
| **knowledge-bank-ui** | Knowledge UI | React components |

#### **UI & Design System**
| Package | Purpose | Components |
|---------|---------|-----------|
| **design-system** | shadcn/ui setup | 100+ components |
| **ui** | Project-specific UI | Custom components |
| **knowledge-bank-ui** | Knowledge search UI | Search, results |

#### **Workflow & Orchestration**
| Package | Purpose | Features |
|---------|---------|----------|
| **orchestrator** | Workflow engine | Step execution, state |
| **omni-router** | Request routing | Path matching, middleware |

#### **DevOps & Development**
| Package | Purpose | Utilities |
|---------|---------|-----------|
| **adk** | Adapter Development Kit | Types, utilities |
| **adapters** | Adapter implementations | Concrete adapters |
| **accelerators** | Performance optimizations | Caching, batching |
| **bootstrap** | Initialization | App startup |
| **loader** | Module loader | Dynamic imports |
| **integration-tests** | E2E tests | Playwright tests |
| **sdk** | External SDK | Public API |

---

### **Layer 3: Services** ⚙️

Cloudflare Workers-based microservices:

#### **Core Infrastructure Services**

**Gateway** (API Gateway)
- Framework: Hono
- Role: Request routing, authentication, rate limiting
- Port: Deployed to Cloudflare edge

**SPINE** (Data Spine)
- Database: PostgreSQL
- Role: Unified data schema, entity storage
- Features: Schema registry, data versioning

**Pipeline** (Data Processing)
- Role: ETL, data transformation, sync
- Runtime: Durable Objects for long-running tasks

**Intelligence** (AI Operations)
- LLM Providers: OpenAI, Anthropic, Google
- Role: AI execution, embeddings, completions

**Hermes** (Event Queue)
- Technology: Redis + custom messaging
- Role: Event streaming, pub/sub, notifications

---

#### **Integration Services**

**Connector** (50+ SaaS Integrations)
- Purpose: Primary connector service
- Supports: OAuth, API key, custom auth
- Integrations: Salesforce, HubSpot, Monday.com, etc.

**Connector-Sync** (Sync Orchestration)
- Purpose: Data synchronization
- Features: Conflict resolution, bidirectional sync

**Provider-Management** (Provider Provisioning)
- Purpose: Third-party provider setup
- Protocol: Model Context Protocol (MCP)

**Integration-Management-MCP** (Integration Lifecycle)
- Purpose: Install, update, remove integrations
- Protocol: MCP for standardization

**MCP-Connector** & **MCP-Pool** (MCP Protocol)
- Purpose: Model Context Protocol support
- Features: Tool execution, resource management

**Marketplace-Installation** (Vercel Marketplace)
- Purpose: App installation from marketplace
- Platform: Vercel integration framework

---

#### **Business Logic Services**

**Admin** (Administration)
- Endpoints: User management, org settings
- Auth: Requires admin role

**Agent-Registry** (AI Agent Management)
- Purpose: Register, configure, deploy AI agents
- Features: Version control, testing

**Billing** (Billing & Invoicing)
- Provider: Stripe
- Features: Usage tracking, recurring billing

**Continuity** (Disaster Recovery)
- Purpose: Backup, restore, failover
- Strategy: Point-in-time recovery

**Knowledge** (Knowledge Base)
- Storage: Vector DB + PostgreSQL
- Features: Semantic search, RAG

**Schema-AI** (AI Schema Generation)
- Purpose: Automatically generate data schemas
- Input: Natural language or sample data

**Signals** (Analytics & Events)
- Storage: BigQuery
- Purpose: Event tracking, user behavior analysis

**Task-Management** (Job Scheduling)
- Purpose: Async job execution
- Features: Retries, backoff, priority queues

**Telemetry** (Observability)
- Provider: Sentry
- Features: Error tracking, performance monitoring

**Tenants** (Tenant Isolation)
- Purpose: Multi-tenant data segregation
- Features: Namespace isolation, quota management

**Twin-Orchestrator** (Digital Twin)
- Purpose: Entity state synchronization
- Features: Event sourcing, projections

**Webhook-Ingress** (Incoming Webhooks)
- Purpose: Accept webhooks from external services
- Features: Validation, routing, retry logic

**Workflow** (Workflow Engine)
- Runtime: Durable Objects
- Features: Long-running workflows, resumable steps

---

#### **Support Services**

**Folder-Watcher** (File Monitoring)
- Purpose: Watch for file changes
- Use Case: Sync triggers

**Loader** (Module Loading)
- Purpose: Dynamic module loading
- Features: Plugin system

**Vercel-MCP** (Vercel Integration)
- Purpose: Vercel API integration
- Protocol: MCP

---

## Key Integration Map

### **SaaS Connectors** (50+ Integrations)

#### **CRM & Sales**
- ![Salesforce](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/salesforce/default.svg) **Salesforce**
- ![HubSpot](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/hubspot/default.svg) **HubSpot**
- ![Pipedrive](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/pipedrive/default.svg) **Pipedrive**

#### **Project Management**
- ![Monday.com](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/mondaycom/default.svg) **Monday.com**
- ![Asana](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/asana/default.svg) **Asana**
- ![Jira](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/jira/default.svg) **Jira**

#### **Communication**
- ![Slack](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/slack/default.svg) **Slack**
- ![Microsoft Teams](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/microsoft-teams/default.svg) **Teams**
- ![Discord](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/discord/default.svg) **Discord**

#### **Analytics**
- ![Google Analytics](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googleanalytics/default.svg) **Google Analytics**
- ![Mixpanel](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/mixpanel/default.svg) **Mixpanel**
- ![Amplitude](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/amplitude/default.svg) **Amplitude**

#### **Content & Docs**
- ![Notion](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/notion/default.svg) **Notion**
- ![Coda](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/coda/default.svg) **Coda**
- ![Airtable](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/airtable/default.svg) **Airtable**

#### **Payments**
- ![Stripe](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/stripe/default.svg) **Stripe**
- ![PayPal](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/paypal/default.svg) **PayPal**

#### **Cloud Providers**
- ![AWS](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/amazonaws/default.svg) **AWS**
- ![Google Cloud](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googlecloud/default.svg) **Google Cloud**
- ![Azure](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/microsoft-azure/default.svg) **Azure**

#### **AI Models**
- ![OpenAI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/openai/default.svg) **OpenAI** (GPT-4, GPT-3.5)
- ![Anthropic](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/anthropic/default.svg) **Anthropic** (Claude)
- ![Google AI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googleai/default.svg) **Google AI** (Gemini)

---

## Technology Stack Summary

### **Frontend**
- ![Next.js](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/nextjs/default.svg) **Next.js 16** - React framework
- ![React](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg) **React 18** - UI library
- ![Tailwind CSS](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/tailwindcss/default.svg) **Tailwind CSS 4** - Styling
- ![shadcn/ui](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/shadcn/default.svg) **shadcn/ui** - Components
- ![TypeScript](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/typescript/default.svg) **TypeScript 5** - Type safety

### **Backend**
- ![Cloudflare Workers](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/cloudflare/default.svg) **Cloudflare Workers** - Edge compute
- **Hono** - Web framework
- ![PostgreSQL](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/postgresql/default.svg) **PostgreSQL** - Database
- ![Redis](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/redis/default.svg) **Redis** - Caching

### **DevOps**
- ![pnpm](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/pnpm/default.svg) **pnpm 10.4** - Package manager
- ![Turborepo](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/turborepo/default.svg) **Turborepo** - Build orchestration
- ![Playwright](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/playwright/default.svg) **Playwright** - E2E tests
- ![Vitest](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/vitest/default.svg) **Vitest** - Unit tests
- ![ESLint](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/eslint/default.svg) **ESLint** - Linting
- ![Prettier](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/prettier/default.svg) **Prettier** - Formatting

---

## Key Commands

```bash
# Development
pnpm install                    # Install all dependencies
pnpm dev                        # Start platform app
pnpm dev:all                    # Start all apps & services

# Building
pnpm build                      # Build all packages
pnpm run build                  # Build with Turbo

# Quality
pnpm lint                       # Lint codebase
pnpm test                       # Run unit tests
pnpm test:e2e                   # Run E2E tests
pnpm typecheck                  # Type check

# Deployment
pnpm deploy:worker              # Deploy to Cloudflare
pnpm release:deploy             # Production release

# Maintenance
pnpm clean                      # Clean all artifacts
pnpm format                     # Format code
```

---

## Workspace Dependencies

### **Platform App** depends on:
```
@integratewise/config
@integratewise/connectors
lucide-react (icons)
swr (data fetching)
```

### **Services** depend on:
```
@integratewise/core
@integratewise/api
@integratewise/types
@integratewise/db
@integratewise/auth
@integratewise/connectors
```

---

## Build Pipeline

```
pnpm install
    ↓
pnpm typecheck (TypeScript)
    ↓
pnpm lint (ESLint + Prettier)
    ↓
pnpm test (Vitest)
    ↓
pnpm test:e2e (Playwright)
    ↓
pnpm build
    ├── Next.js build (apps)
    ├── Package build (packages)
    └── Worker build (services)
    ↓
Deploy
```

---

## Architecture Visualization

View the complete architecture with logos at:
```
http://localhost:3002/architecture
```

This page displays:
- All 9 applications with logos
- All 45+ packages organized by category
- All 30+ microservices
- All 50+ SaaS integrations
- Complete tech stack with CDN logos

---

## Documentation

- **Full Architecture Map**: `MONOREPO_ARCHITECTURE_MAP.md`
- **Service Documentation**: `docs/platform/services/`
- **API Documentation**: `packages/api/README.md`
- **Connector Framework**: `packages/connectors/README.md`
- **Database Schema**: `packages/spine-schema/docs/`

---

## Support & Maintenance

**Package Manager**: pnpm 10.4.1  
**Node Version**: 20+  
**Package Lock**: pnpm-lock.yaml  

For issues or questions, refer to:
- `docs/` directory for comprehensive guides
- Individual package READMEs for specific components
- ARCHITECTURE.md for system design overview

---

**Status**: ✅ Production Ready  
**Version**: 1.0  
**Last Verified**: August 6, 2026
