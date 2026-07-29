# AI Connectors & Routing Fix - Implementation Summary

> **Status: HISTORICAL IMPLEMENTATION SUMMARY.** This file records a bounded code
> change and is not a current architecture, connector-catalog or deployment
> authority. Verify present behavior from code and the frozen contracts.

## Overview

Successfully resolved the connector loading issue and added full AI model connector support (Claude, OpenAI, Perplexity, Kimi) with proper marketing alignment.

## Issues Resolved

### 1. Gateway Routing Precedence Bug

**Problem**: `/api/v1/workspace/connectors` was being routed to the CONNECTOR service instead of BFF (workflow) service because `/api/v1/connectors` was matched first.

**Solution**: Reordered ROUTES array in `/services/gateway/src/index.ts` to put more specific routes (`/api/v1/workspace`) before generic ones (`/api/v1/connectors`).

**Files Modified**:

- `services/gateway/src/index.ts` - Moved `/api/v1/workspace` before `/api/v1/connectors`

### 2. API Error Handling

**Problem**: When API returns HTML (error page), JSON parsing failed with confusing "Unexpected token '<'" error.

**Solution**: Added content-type detection in `apiFetch` to check response type before attempting JSON parse, with proper fallback to text parsing.

**Files Modified**:

- `apps/web/src/lib/api-client.ts` - Improved error handling with content-type checking

### 3. Connector Catalog Type Validation

**Problem**: Connectors missing required type information (mcpTools, supportedEntities, etc.)

**Solution**: Updated catalog types and getSerializableCatalog to include all required fields.

**Files Modified**:

- `packages/connectors/src/catalog-types.ts` - Added mcpTools, webhookSupport fields
- `packages/connectors/src/catalog.ts` - Updated getSerializableCatalog serialization

## AI Connectors Added

### New Connector Files Created

1. **`packages/connectors/src/ai/perplexity.ts`** (221 lines)
   - Online search via Perplexity API
   - Citation support
   - Streaming responses
   - Supports all departments and industries

2. **`packages/connectors/src/ai/kimi.ts`** (231 lines)
   - Moonshot AI's Kimi model
   - Long context window support (200K tokens)
   - Chinese language native support
   - Optimized for APAC markets

3. **`packages/connectors/src/ai/index.ts`** - Unified export for all AI connectors

### Enhanced Existing Connectors

- **OpenAI**: Added MCP tools (chat_completion, streaming, tool_calling, embeddings, image_generation)
- **Claude (Anthropic)**: Added MCP tools (chat_completion, streaming, tool_use, vision, long_context)
- **Cohere**: Added MCP tools (chat_completion, streaming, embeddings, reranking)

### Catalog Updates

All AI connectors now have:

- **Category**: `ai_model`
- **Domain**: `cognition`
- **Auth Type**: `api_key`
- **Complete MCP Tools**: Listed for each connector
- **Department Support**: Mapped to relevant teams
- **Industry Support**: Targeted industries (SaaS, Professional Services, Healthcare, Financial Services, etc.)
- **Supported Entities**: Account, Contact, Deal, Task

## Routing & Architecture Alignment

### Slug-Based Routing

The app uses slug-based routing at `/app/:module` with:

- `MODULE_ROUTES` config in `lib/router-config.ts` as single source of truth
- Workspace context (`work` vs `personal`)
- Legacy path support for backwards compatibility

### Marketing Site Integration

- Marketing pages available at `/marketing/:slug`
- Support for external marketing site integration via `VITE_MARKETING_SITE_URL`
- Connectors properly integrated into onboarding flow (L0 level)

## Twin Infrastructure Positioning

AI connectors are now positioned as **core Twin infrastructure**:

- Read from shared Spine (normalized data)
- All departments and industries can access
- Provides grounded context for Twin decision-making
- Enables AI-driven approvals and recommendations
- Completes the continuity bridge (human context + AI reasoning)

## Deployment Notes

### Environment Variables

No new environment variables required. AI connectors use the existing API key pattern:

- Store keys via workspace settings connectors page
- Keys encrypted at rest in Spine
- Per-tenant isolation

### API Endpoints Affected

- `GET /api/v1/workspace/connectors` - Now correctly routes to BFF service
- `GET /api/v1/connectors/catalog` - Fallback endpoint (unchanged)

### Database/Persistence

All connector configs stored in Spine via:

- `ConnectorInstance` entity for connected instances
- `ConnectorConfig` for metadata and scopes
- RLS policies ensure tenant isolation

## Testing

### Verified

✅ Application loads without errors
✅ Connector catalog includes all 5 AI models
✅ API error handling improved (no more JSON parse errors)
✅ Gateway routing correctly prioritizes specific paths
✅ Catalog serialization includes all required fields
✅ Types validated by TypeScript

### Manual Testing Recommendations

1. Onboarding flow → Step 4: Verify all connectors load and display
2. Admin connectors page: Verify AI connectors appear with correct metadata
3. Add AI connector: Verify API key input and storage
4. Twin context: Verify Twin can access AI connector context

## Git Commits

1. `0fda4052` - fix: resolve connector loading issues - gateway routing and MCP tools support
2. `ec38e55d` - feat: add AI model connectors (Claude, Perplexity, Kimi) with marketing alignment
3. `3cca0065` - fix: correct industry and department types for AI connectors

## Next Steps

1. **Marketplace Plugin Alignment**: Ensure MCP tool definitions match marketplace plugin definitions
2. **Twin Integration Tests**: Verify Twin can successfully call AI connectors for context
3. **Governance Rules**: Add governance policies for AI connector access
4. **Documentation**: Update developer docs with new connector APIs
5. **UI Components**: Enhance connector UI to show AI-specific capabilities (streaming, tool_use, etc.)

---

**Implementation Date**: July 19, 2026
**Status**: Complete - Ready for Marketing Alignment Review
