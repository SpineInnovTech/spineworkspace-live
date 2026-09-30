# Repository Structure Clarification

**Updated:** July 29, 2026

---

## Repository Split

The SpineWorkspace codebase is split across two repositories:

### 1. spineworkspace-live

**Purpose:** Marketing, Platform Services, and Documentation

**Contents:**

- **Marketing Site** (`apps/marketing`) - Public marketing website
- **Platform Services** (`services/`) - Cloudflare Workers backend services
  - Gateway, Pipeline, Intelligence, MCP Pool, etc.
  - These are the backend microservices that power the platform
- **Shared Packages** (`packages/`) - Shared libraries and utilities
  - Connectors, types, SDK, UI components, etc.
- **Documentation** (`docs/`) - Frozen architecture documentation
  - ARCHITECTURE_LOCK.md, IMPLEMENTATION_CONTRACT_v1.1.md, etc.
- **Infrastructure** (`infrastructure/`) - Infrastructure as code

**Deployment Targets:**

- Marketing: Cloudflare Pages (spineworkspace.com)
- Services: Cloudflare Workers (gateway.dev.spineworkspace.com)
- Packages: Published to npm registry

---

### 2. customerzero

**Purpose:** Product Application (The actual SpineWorkspace product)

**Contents:**

- **Product Application** (Next.js App Router)
  - Workbench UI
  - Onboarding flow
  - Customer Zero platform (internal operations hub)
  - Documentation browser
  - Service architecture diagrams
- **Components** (`components/`)
  - Workbench components
  - AI assistant
  - Sidebar navigation
  - Platform explorer
- **API Routes** (`app/api/`)
  - Documentation indexing
  - File reading
  - Backend endpoints
- **Libraries** (`lib/`)
  - Authentication
  - AI webhook service
  - Platform integrations

**Deployment Targets:**

- Product: Vercel (app.spineworkspace.com)
- Customer Zero: Vercel (customer-zero.spineworkspace.com)

---

## Key Distinctions

### spineworkspace-live = Platform Infrastructure

- Provides the backend services (Gateway, Pipeline, Spine, etc.)
- Provides shared libraries and connectors
- Provides marketing and documentation
- Does NOT contain the actual product UI

### customerzero = Product Application

- Contains the actual SpineWorkspace product UI
- Consumes services from spineworkspace-live
- Implements the Workbench, Twin, and user-facing features
- This is what customers actually use

---

## Architecture Compliance Context

With this split, the architectural violations need to be re-evaluated:

### Issues in spineworkspace-live (Platform/Marketing/Docs):

1. **L1/L2/L4/L7 references** - If these are in marketing site, still an issue. If in platform services (backend), these are acceptable as internal engineering labels.
2. **Descope/Supabase** - Legacy code in platform services, acceptable for backend but should be cleaned up.
3. **Missing endpoints** - These are platform service responsibilities, not product UI.

### Issues in customerzero (Product):

1. **TwinSidebar** - If this exists in customerzero, it's a critical architectural violation.
2. **L1/L2/L4/L7 in product UI** - Critical violation if present.
3. **Product auth implementation** - Should use Clerk as canonical identity authority.

---

## Updated Analysis Plan

The previous analysis in `CODEBASE_ISSUES_AND_CONFUSIONS.md` needs to be split:

### spineworkspace-live Issues:

- Platform service cleanup (Descope, Supabase legacy)
- Marketing site compliance (no L1/L2/L4/L7 in user-facing content)
- Documentation accuracy

### customerzero Issues:

- Product UI architectural compliance
- Twin implementation (should be contextual, not sidebar)
- Auth implementation (Clerk only)
- Workbench single surface design
- Four Buttons implementation

---

## Limitations

**Note:** The customerzero repository is not in the current workspace, so direct code auditing is not possible. The analysis above is based on directory listings and README documentation only.

## Next Steps (Requires Workspace Access)

1. Add customerzero to workspace for direct code auditing
2. Audit customerzero for architectural violations:
   - L1/L2/L4/L7 references in product UI
   - Twin implementation (should be contextual, not sidebar)
   - Auth implementation (Clerk only)
   - Workbench single surface design
   - Four Buttons implementation
3. Re-evaluate spineworkspace-live issues with platform vs product distinction
4. Update frozen architecture docs to clearly apply to both repos
5. Ensure deployment boundaries are clear between platform services and product app

## Platform Contract Context

The Platform-to-Frontend contract specification has been documented in `PLATFORM_TO_FRONTEND_CONTRACT.md`. This defines the clear frontend contract that the Platform (spineworkspace-live) must expose to the Product (customerzero).

Key points:

- Frontend should call only one base URL: `NEXT_PUBLIC_IW_API_URL`
- First API call should be `GET /api/v1/workspace/discovery`
- Platform must expose: identity context, navigation contract, projection contract, connector catalog, connection management, sync contract, capability contract, governance/approvals, Twin contract, signals/attention
- Every response must have standardized envelope with contract version, trace ID, state signaling
- Marketplace onboarding requires separate installation contract before workspace discovery

See `PLATFORM_CONTRACT_GAP_ANALYSIS.md` for current implementation gaps against this contract.
