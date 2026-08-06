# IntegrateWise Monorepo Architecture Map

**Generated**: August 6, 2026  
**Repository**: integratewise-live  
**Branch**: main  
**Status**: Production Ready

---

## Table of Contents
1. [Monorepo Structure](#monorepo-structure)
2. [Applications Layer](#applications-layer)
3. [Packages Layer](#packages-layer)
4. [Services Layer](#services-layer)
5. [Integration Map](#integration-map)
6. [Technology Stack](#technology-stack)

---

## Monorepo Structure

```
integratewise-live (pnpm workspaces)
├── apps/                    # User-facing applications
├── packages/                # Shared libraries and utilities
├── services/                # Backend microservices
├── configs/                 # Configuration templates
├── contracts/               # Shared types and contracts
├── docs/                    # Documentation
└── scripts/                 # Build and deployment scripts
```

---

## Applications Layer

### **1. Platform** (Primary App)
**Location**: `apps/platform`  
**Type**: Next.js 16 with Webpack  
**Role**: Core dashboard and workspace interface

```
apps/platform/
├── package.json
├── next.config.js
├── app/                     # App Router pages
├── components/              # React components
├── lib/                     # Utilities
├── styles/                  # Tailwind CSS
└── public/                  # Static assets
```

**Dependencies**:
- ![Next.js](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/nextjs/default.svg) **Next.js 16.0.11** - React Framework
- ![React](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg) **React 18.3.1** - UI Library
- ![TypeScript](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/typescript/default.svg) **TypeScript 5.5.0** - Type Safety
- ![Tailwind CSS](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/tailwindcss/default.svg) **Tailwind CSS 4.1.9** - Styling
- **@integratewise/config** (workspace)
- **@integratewise/connectors** (workspace)
- **lucide-react** - Icon Library
- **swr** - Data Fetching

---

### **2. Web** (Marketing & Public Site)
**Location**: `apps/web`  
**Type**: Next.js Application  
**Role**: Public-facing marketing and documentation site

**Key Features**:
- Landing pages
- Product documentation
- Integration guides
- Blog and tutorials

---

### **3. Marketing** (Campaign Management)
**Location**: `apps/marketing`  
**Type**: Campaign and content management  
**Role**: Marketing automation and customer communication

---

### **4. Desktop** (Electron App)
**Location**: `apps/desktop`  
**Type**: Electron + React  
**Role**: Cross-platform desktop application

**Integrations**:
- ![Electron](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/electron/default.svg) **Electron** - Desktop Framework
- System tray features
- File synchronization
- Offline support

---

### **5. Mobile** (React Native)
**Location**: `apps/mobile`  
**Type**: React Native / Expo  
**Role**: iOS and Android mobile application

**Integrations**:
- ![React Native](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg) **React Native** - Mobile Framework
- ![Expo](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/expo/default.svg) **Expo** - Managed Hosting

---

### **6. One-Access** (SSO Management)
**Location**: `apps/one-access`  
**Type**: Authentication Dashboard  
**Role**: Single Sign-On and identity management

**Features**:
- SSO configuration
- OAuth provider setup
- User access control
- Session management

---

### **7. Workspace** (Team Collaboration)
**Location**: `apps/workspace`  
**Type**: Collaborative workspace  
**Role**: Team communication and project management

**Integration**:
- ![Slack](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/slack/default.svg) **Slack** - Notifications
- ![Microsoft Teams](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/microsoft-teams/default.svg) **Microsoft Teams** - Integration
- ![Discord](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/discord/default.svg) **Discord** - Community

---

### **8. Platform Console** (Admin Interface)
**Location**: `apps/platform-console`  
**Type**: Administrative dashboard  
**Role**: System administration and monitoring

**Features**:
- User management
- System health dashboard
- Audit logs
- Configuration management

---

### **9. Portfolio** (Showcase)
**Location**: `apps/portfolio`  
**Type**: Portfolio/showcase site  
**Role**: Case studies and success stories

---

## Packages Layer

### **Core Business Logic**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **api** | API client and types | axios, zod |
| **core** | Core business logic | lodash, date-fns |
| **kernel** | Platform kernel | custom types |
| **contracts** | Shared TypeScript contracts | types |
| **types** | Global type definitions | TypeScript |

---

### **Data & Database**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **db** | Database abstractions | ![PostgreSQL](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/postgresql/default.svg) **PostgreSQL** drivers |
| **spine-schema** | SPINE schema definitions | JSON schema |
| **spine-entities** | Entity models | types |
| **spine-network** | Network topology | core |
| **spine-schema-generator** | Auto-generates schemas | TypeScript compiler |

---

### **Authentication & Security**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **auth** | Auth providers and flows | ![Auth.js](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/authjs/default.svg) **Auth.js** |
| **auth-connectors-mfe** | Connector authentication MFE | React |
| **auth-onboarding-mfe** | Onboarding MFE | React |
| **rbac** | Role-based access control | core |
| **tenancy** | Multi-tenancy support | db |

---

### **Integration & Connectors**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **connectors** | Integration framework | core, contracts |
| **connector-contracts** | Connector type definitions | types |
| **connector-utils** | Helper utilities | core |
| **provider-base** | Base provider class | core |
| **host-platform-connector** | Host platform integration | core |
| **integratewise-mcp-tool-connector** | ![MCP](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/modelcontextprotocol/default.svg) **Model Context Protocol** connector | core |

---

### **UI & Design System**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **design-system** | Component library | ![Shadcn](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/shadcn/default.svg) **shadcn/ui**, Tailwind |
| **ui** | UI components | React, design-system |
| **knowledge-bank-ui** | Knowledge base UI | React, design-system |
| **platform-mfe** | Platform MFE components | React |

---

### **Data Processing**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **normalizer** | Data normalization | lodash |
| **orchestrator** | Workflow orchestration | core |
| **projection-engine** | Projection queries | db |
| **projection-contracts** | Projection types | types |
| **omni-router** | Request routing | core |

---

### **AI & Knowledge**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **hermes-spine-memory** | AI memory layer | ![OpenAI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/openai/default.svg) **OpenAI embeddings** |
| **model-gateway** | LLM gateway abstraction | core |

---

### **Infrastructure & DevOps**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **config** | Shared configuration | types |
| **workbench-config** | Workbench settings | config |
| **loader** | Module loader | core |
| **bootstrap** | Initialization utilities | core |
| **adk** | Adapter Development Kit | types |
| **adapters** | Adapter implementations | adk |
| **accelerators** | Performance accelerators | core |

---

### **Integration Testing**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **integration-tests** | E2E test suite | ![Playwright](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/playwright/default.svg) **Playwright** |
| **sdk** | SDK for external integrations | core, types |
| **gateway-sdk** | Gateway client SDK | core |

---

### **Webhooks & Events**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **webhooks** | Webhook management | core |
| **coda-pack** | ![Coda](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/coda/default.svg) **Coda** integration pack | core |

---

### **Advanced Features**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **handoff-adapters** | Process handoff logic | core |
| **domain-shells** | Domain-specific shells | core |
| **lib** | Utility library | core |

---

## Services Layer

### **Backend Microservices** (Cloudflare Workers)

#### **Core Services**

| Service | Purpose | Tech Stack | Role |
|---------|---------|-----------|------|
| **gateway** | API Gateway | ![Cloudflare Workers](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/cloudflare/default.svg) **Cloudflare Workers**, **Hono** | Request routing, auth |
| **spine** | Data spine (unified schema) | Workers, **PostgreSQL** | Central data layer |
| **pipeline** | Data processing pipeline | Workers | ETL operations |
| **intelligence** | AI/ML operations | Workers, ![OpenAI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/openai/default.svg) **OpenAI**, ![Anthropic](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/anthropic/default.svg) **Anthropic** | LLM execution |
| **hermes** | Message queue & events | Workers, **Redis** | Event streaming |

---

#### **Integration Services**

| Service | Purpose | Tech Stack | Integrates With |
|---------|---------|-----------|-----------------|
| **connector** | Primary connector service | Workers | All SaaS tools |
| **connector-sync** | Sync orchestration | Workers | Data sources |
| **provider-management-mcp** | Provider provisioning | Workers, MCP | Third-party platforms |
| **integration-management-mcp** | Integration lifecycle | Workers, MCP | Platform management |
| **mcp-connector** | MCP protocol support | Workers | Model Context Protocol |
| **mcp-pool** | MCP instance pool | Workers | Resource management |
| **marketplace-installation** | Marketplace operations | Workers | ![Vercel](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/vercel/default.svg) **Vercel** Marketplace |

---

#### **Specialized Services**

| Service | Purpose | Tech Stack | Features |
|---------|---------|-----------|----------|
| **admin** | Administration API | Workers | User/org management |
| **agent-registry** | AI agent registration | Workers | Agent lifecycle |
| **billing** | Billing & invoicing | Workers, ![Stripe](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/stripe/default.svg) **Stripe** | Payments, usage tracking |
| **continuity** | Disaster recovery | Workers | Data backup, restoration |
| **folder-watcher** | File system monitoring | Workers | File sync |
| **iw-agent-runtime** | Agent execution | Workers, ![Node.js](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/nodejs/default.svg) **Node.js** | Sandboxed execution |
| **knowledge** | Knowledge base | Workers, **Vector DB** | Semantic search |
| **schema-ai** | Schema generation | Workers | AI-powered schema design |
| **signals** | Analytics & signals | Workers, **BigQuery** | Event tracking |
| **task-management** | Task execution | Workers | Job scheduling |
| **telemetry** | Observability | Workers, ![Sentry](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/sentry/default.svg) **Sentry** | Logging, monitoring |
| **tenants** | Tenant isolation | Workers | Multi-tenancy |
| **twin-orchestrator** | Digital twin management | Workers | State sync |
| **vercel-mcp** | ![Vercel](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/vercel/default.svg) **Vercel** MCP integration | Workers, MCP | Vercel API |
| **webhook-ingress** | Webhook ingestion | Workers | Incoming webhooks |
| **workflow** | Workflow engine | Workers, **Durable Objects** | Long-running tasks |

---

## Integration Map

### **SaaS & Third-Party Integrations**

#### **Business Tools**
- ![Salesforce](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/salesforce/default.svg) **Salesforce** - CRM
- ![HubSpot](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/hubspot/default.svg) **HubSpot** - Marketing & CRM
- ![Pipedrive](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/pipedrive/default.svg) **Pipedrive** - Sales
- ![Monday.com](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/mondaycom/default.svg) **Monday.com** - Project Management
- ![Asana](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/asana/default.svg) **Asana** - Work management
- ![Jira](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/jira/default.svg) **Jira** - Issue tracking

#### **Communication**
- ![Slack](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/slack/default.svg) **Slack** - Team messaging
- ![Microsoft Teams](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/microsoft-teams/default.svg) **Teams** - Enterprise chat
- ![Discord](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/discord/default.svg) **Discord** - Community
- ![Twilio](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/twilio/default.svg) **Twilio** - SMS/Voice

#### **Analytics & Data**
- ![Google Analytics](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googleanalytics/default.svg) **Google Analytics** - Web analytics
- ![Segment](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/segment/default.svg) **Segment** - CDP
- ![Mixpanel](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/mixpanel/default.svg) **Mixpanel** - Product analytics
- ![Amplitude](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/amplitude/default.svg) **Amplitude** - Behavioral analytics

#### **Document & Content**
- ![Notion](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/notion/default.svg) **Notion** - Knowledge base
- ![Coda](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/coda/default.svg) **Coda** - Docs & workflows
- ![Google Docs](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googledocs/default.svg) **Google Docs** - Document editing
- ![Airtable](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/airtable/default.svg) **Airtable** - Structured data

#### **Developer Tools**
- ![GitHub](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/github/default.svg) **GitHub** - Source control
- ![GitLab](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/gitlab/default.svg) **GitLab** - DevOps
- ![Bitbucket](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/bitbucket/default.svg) **Bitbucket** - Git hosting
- ![Linear](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/linear/default.svg) **Linear** - Issue tracking
- ![Sentry](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/sentry/default.svg) **Sentry** - Error tracking

#### **Payments & Billing**
- ![Stripe](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/stripe/default.svg) **Stripe** - Payments
- ![PayPal](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/paypal/default.svg) **PayPal** - Online payments
- ![Square](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/square/default.svg) **Square** - POS

#### **Cloud & Infrastructure**
- ![AWS](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/amazonaws/default.svg) **AWS** - Cloud services
- ![Google Cloud](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googlecloud/default.svg) **Google Cloud** - Cloud platform
- ![Azure](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/microsoft-azure/default.svg) **Azure** - Enterprise cloud
- ![Cloudflare](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/cloudflare/default.svg) **Cloudflare** - Edge computing
- ![Vercel](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/vercel/default.svg) **Vercel** - Frontend platform

#### **AI & ML**
- ![OpenAI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/openai/default.svg) **OpenAI** - GPT models
- ![Anthropic](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/anthropic/default.svg) **Anthropic** - Claude models
- ![Google AI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googleai/default.svg) **Google AI** - Gemini
- ![Cohere](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/cohere/default.svg) **Cohere** - NLP models

---

## Technology Stack

### **Frontend Stack**

| Layer | Technology | Logo | Purpose |
|-------|-----------|------|---------|
| **Framework** | ![Next.js](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/nextjs/default.svg) Next.js 16 | React SSR/SSG |
| **React** | ![React](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg) React 18.3.1 | UI library |
| **Styling** | ![Tailwind CSS](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/tailwindcss/default.svg) Tailwind CSS 4.1 | Utility-first CSS |
| **Components** | ![Shadcn](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/shadcn/default.svg) shadcn/ui | Component library |
| **Icons** | lucide-react | Icon set |
| **Data Fetch** | SWR | Client-side caching |
| **Types** | ![TypeScript](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/typescript/default.svg) TypeScript 5.5 | Type safety |
| **Mobile** | ![React Native](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/react/default.svg) React Native | Cross-platform |
| **Desktop** | ![Electron](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/electron/default.svg) Electron | Desktop apps |

---

### **Backend Stack**

| Layer | Technology | Logo | Purpose |
|-------|-----------|------|---------|
| **Runtime** | ![Cloudflare Workers](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/cloudflare/default.svg) Cloudflare Workers | Serverless compute |
| **Framework** | Hono | Lightweight web framework |
| **Database** | ![PostgreSQL](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/postgresql/default.svg) PostgreSQL | Primary database |
| **Vector DB** | ![Pinecone](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/pinecone/default.svg) Pinecone / ![Weaviate](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/weaviate/default.svg) Weaviate | Embeddings |
| **Cache** | ![Redis](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/redis/default.svg) Redis | In-memory cache |
| **Message Queue** | ![RabbitMQ](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/rabbitmq/default.svg) RabbitMQ / Hermes | Event streaming |
| **Job Queue** | Durable Objects | Workflow execution |
| **Analytics** | ![BigQuery](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/bigquery/default.svg) BigQuery | Analytics warehouse |

---

### **DevOps & Infrastructure**

| Service | Technology | Logo | Purpose |
|---------|-----------|------|---------|
| **Package Manager** | ![pnpm](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/pnpm/default.svg) pnpm 10.4.1 | Workspace management |
| **Monorepo** | ![Turborepo](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/turborepo/default.svg) Turborepo | Build orchestration |
| **Testing** | ![Vitest](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/vitest/default.svg) Vitest | Unit tests |
| **E2E Testing** | ![Playwright](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/playwright/default.svg) Playwright 1.58 | End-to-end tests |
| **Linting** | ![ESLint](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/eslint/default.svg) ESLint 9.0 | Code quality |
| **Formatting** | ![Prettier](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/prettier/default.svg) Prettier 3.4 | Code formatting |
| **Git Hooks** | Lefthook | Pre-commit hooks |
| **Deployment** | ![Wrangler](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/wrangler/default.svg) Wrangler 4.76 | Worker deployment |
| **Monitoring** | ![Sentry](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/sentry/default.svg) Sentry | Error tracking |
| **Logging** | ![Datadog](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/datadog/default.svg) Datadog | Centralized logging |

---

### **AI & Machine Learning**

| Component | Technology | Logo |
|-----------|-----------|------|
| **LLM Providers** | ![OpenAI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/openai/default.svg) OpenAI, ![Anthropic](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/anthropic/default.svg) Anthropic, ![Google AI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/googleai/default.svg) Google |
| **Embeddings** | ![OpenAI](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/openai/default.svg) OpenAI Embeddings |
| **Vector Search** | ![Pinecone](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/pinecone/default.svg) Pinecone |
| **RAG Framework** | LangChain, LlamaIndex |

---

## Deployment Architecture

### **Environments**
- **Development**: `pnpm dev:all` (local)
- **Test**: Cloudflare Workers (staging)
- **Production**: Cloudflare Workers (global edge)

### **Build Pipeline**
```
pnpm install
  ↓
pnpm run typecheck (TypeScript)
  ↓
pnpm run lint (ESLint)
  ↓
pnpm run test (Vitest)
  ↓
pnpm run build (Next.js + Workers)
  ↓
Deploy to Vercel / Cloudflare
```

---

## Key Features by Service

### **Authentication & Authorization**
- ![Auth.js](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/authjs/default.svg) **Auth.js** integration
- Multi-provider SSO support
- ![OAuth 2.0](https://cdn.jsdelivr.net/gh/glincker/thesvg@main/public/icons/oauth/default.svg) **OAuth 2.0** flows
- RBAC and ABAC

### **Data Integration**
- 50+ pre-built connectors
- Bi-directional sync
- Conflict resolution
- Data transformation pipelines

### **AI & Automation**
- AI-powered schema generation
- Agent framework
- Workflow automation
- Natural language queries

### **Analytics**
- Event tracking
- User behavior analysis
- Performance monitoring
- Usage-based billing

---

## Command Reference

| Command | Purpose |
|---------|---------|
| `pnpm install --frozen-lockfile` | Install all dependencies |
| `pnpm dev` | Start platform app (port 3002) |
| `pnpm dev:all` | Start all apps and services |
| `pnpm build` | Build all packages |
| `pnpm lint` | Lint codebase |
| `pnpm test` | Run tests |
| `pnpm test:e2e` | Run E2E tests |
| `pnpm deploy:worker` | Deploy to Cloudflare |
| `pnpm release:deploy` | Production release |

---

## Architecture Diagrams

### **Data Flow**
```
External SaaS Tools
       ↓
  Connectors
       ↓
 SPINE (Schema)
       ↓
 Projection Engine
       ↓
 Applications
```

### **Microservices**
```
                    ┌─────────────┐
                    │   Gateway   │
                    └─────────────┘
                          ↓
         ┌────────────────┼────────────────┐
         ↓                ↓                ↓
    ┌────────┐      ┌─────────┐     ┌──────────┐
    │  Spine │      │Pipeline │     │Intelligence│
    └────────┘      └─────────┘     └──────────┘
         ↓                ↓                ↓
    ┌────────┐      ┌─────────┐     ┌──────────┐
    │Connectors     │Analytics│     │ AI Agents│
    └────────┘      └─────────┘     └──────────┘
```

---

**Document Version**: 1.0  
**Last Updated**: August 6, 2026  
**Maintained by**: IntegrateWise Platform Team
