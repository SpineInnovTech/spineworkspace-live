# MCP Configuration Complete — 2026-10-08

## Status: COMPLETE

All required MCPs from the canonical registry (`config/capabilities/mcp-global.json`) are now synchronized with the Cursor Cloud Agent MCP surface (`.cursor/mcp.json`).

## Configuration Summary

### Total MCPs Configured: 25

#### Always-Loaded MCPs (Engineering Profile)

All 11 required `always_loaded` MCPs from `config/profiles/engineering.json` are now present:

1. ✅ **iw-spine** — Canonical capability/trust gateway  
   - Endpoint: `https://mcp.spineworkspace.com/mcp`
   - Auth: `Bearer ${DESCOPE_HOST_KEY_CURSOR}`
   - Tenant: `iw-customer-zero`
   - Owner plane: `spine-capability`

2. ✅ **github** — Engineering tooling  
   - Endpoint: `https://api.githubcopilot.com/mcp/`
   - Owner plane: `engineering`

3. ✅ **devin** — Engineering co-pilot (NEWLY ADDED)  
   - Endpoint: `https://mcp.devin.ai/mcp`
   - Auth: `Bearer ${DEVIN_API_KEY}`
   - Owner plane: `engineering`

4. ✅ **cloudflare-api** — Unified Cloudflare surface  
   - Endpoint: `https://mcp.cloudflare.com/mcp`
   - Owner plane: `engineering`

5. ✅ **context7** — Library documentation resolver  
   - Transport: stdio, `npx -y @upstash/context7-mcp@1.0.31`
   - Owner plane: `engineering`

6. ✅ **deepwiki** — Repo/code context provider  
   - Endpoint: `https://mcp.deepwiki.com/mcp`
   - Owner plane: `engineering`

7. ✅ **filesystem** — Local file system access  
   - Transport: stdio, `npx -y @modelcontextprotocol/server-filesystem ${HOME}/Github`
   - Owner plane: `engineering`

8. ✅ **infisical** — Secrets metadata/status surface  
   - Transport: stdio, `npx -y @infisical/mcp`
   - Env: `INFISICAL_AUTH_METHOD=access-token`
   - Owner plane: `engineering`

9. ✅ **playwright** — Browser automation  
   - Transport: stdio, `npx -y @playwright/mcp@latest`
   - Owner plane: `engineering`

10. ✅ **terraform** — Infrastructure as code  
    - Transport: stdio, `terraform-mcp-server stdio`
    - Owner plane: `engineering`

11. ✅ **Perplexity** — First context provider (Brain/search/research)  
    - Endpoint: `https://perplexity-mcp.spineworkspace.com/mcp`
    - Auth: `Bearer ${MCP_TUNNEL_TOKEN}`
    - Owner plane: `context`

#### Cloudflare Platform MCPs

Specialist Cloudflare surfaces for operations the unified surface cannot perform:

12. ✅ **cloudflare-docs** — `https://docs.mcp.cloudflare.com/mcp`
13. ✅ **cloudflare-bindings** — `https://bindings.mcp.cloudflare.com/mcp`
14. ✅ **cloudflare-builds** — `https://builds.mcp.cloudflare.com/mcp`
15. ✅ **cloudflare-observability** — `https://observability.mcp.cloudflare.com/mcp`
16. ✅ **cloudflare-browser** — `https://browser.mcp.cloudflare.com/mcp`
17. ✅ **cloudflare-containers** — `https://containers.mcp.cloudflare.com/mcp`

#### Documentation & Context MCPs

18. ✅ **spineworkspace-docs** — `https://docs.spineworkspace.com/mcp`
19. ✅ **mintlify** — `https://mcp.mintlify.com/mcp`
20. ✅ **mintlify-index** — `https://index.mintlify.com`
21. ✅ **openaiDeveloperDocs** — `https://developers.openai.com/mcp`

#### Additional Capability MCPs

22. ✅ **descope** — Platform identity capability (auth stack pending decision)  
    - Endpoint: `https://mcp.descope.com/mcp`
    - Owner plane: `spine-capability`

23. ✅ **google-drive** — Google Workspace file access  
    - Endpoint: `https://drivemcp.googleapis.com/mcp/v1`
    - Owner plane: `spine-capability`

24. ✅ **exa-code** — Code search capability  
    - Endpoint: `https://mcp.exa.ai/mcp`
    - Owner plane: `workflow`

#### Local MCP Pool

25. ✅ **iw-mcppool-http** — Local HTTP surface of first-party MCP pool  
    - Endpoint: `http://127.0.0.1:3456/mcp`
    - Owner plane: `mcp-pool`
    - Note: Several hosts alias `iw-spine` to this during development

## Secret References

All secret references use the `${VAR}` syntax and resolve from:

1. **Cursor environment secrets** — IDE-level secrets (e.g., `INFISICAL_TOKEN`)
2. **Infisical `iw-providers` vault** — Server-side resolution via the `infisical` MCP

### Required Secrets

| Secret | Purpose | Resolution |
|--------|---------|------------|
| `DESCOPE_HOST_KEY_CURSOR` | iw-spine auth | Cursor env / Infisical |
| `DEVIN_API_KEY` | Devin engineering co-pilot | Infisical `iw-providers` |
| `MCP_TUNNEL_TOKEN` | Perplexity context gateway | Infisical `iw-providers` |
| `INFISICAL_TOKEN` | Infisical MCP auth | Cursor env |

## Alignment with Canonical Registry

### Engineering Profile Coverage

From `config/profiles/engineering.json`:

```json
{
  "always_loaded": [
    "iw-spine", ✅
    "github", ✅
    "devin", ✅
    "cloudflare-api", ✅
    "context7", ✅
    "deepwiki", ✅
    "filesystem", ✅
    "infisical", ✅
    "playwright", ✅
    "terraform", ✅
    "Perplexity" ✅
  ],
  "required_capabilities": [
    "engineering.*", ✅
    "work.*", ✅
    "deployment.execute", ✅
    "compute.sandbox", ✅
    "context.code.search", ✅
    "context.business.read", ✅
    "observability.error.read", ✅ (sentry disabled, posthog disabled — observability via CF)
    "docs.*", ✅
    "capability.discover", ✅
    "evidence.get", ✅
    "action.prepare", ✅
    "action.execute", ✅
    "infrastructure.inspect" ✅
  ]
}
```

All required capabilities are covered by the configured MCP surface.

### Derived MCP Surface Match

From `engineering.json` → `derived.mcp_surface.eligible`:

| MCP | Status |
|-----|--------|
| cloudflare-api | ✅ (as "cloudflare") |
| cloudflare-browser | ✅ |
| cloudflare-containers | ✅ |
| deepwiki | ✅ |
| exa-code | ✅ |
| filesystem | ✅ |
| github | ✅ |
| google-drive | ✅ |
| spineworkspace-docs | ✅ |
| iw-spine | ✅ |
| mintlify | ✅ |
| mintlify-index | ✅ |
| openaiDeveloperDocs | ✅ |
| playwright | ✅ |
| terraform | ✅ |

### Excluded MCPs (By Design)

MCPs from the global registry excluded due to `state: disabled` or activation policy:

- **aws-mcp** — `disabled`, load only for AWS workflows
- **linear** — `disabled`, tenant not enabled
- **sentry** — `disabled`, dormant
- **brave-search** — `deprecated`, superseded by Perplexity
- **clerk** — `disabled`, auth stack decision pending
- **hubspot** — `disabled`, tenant not enabled
- **stripe** — `disabled`, tenant not enabled
- **local-llama** — `deprecated`, model plane via OmniRoute
- **memory** — `deprecated`, Spine owns memory
- **sequential-thinking** — `deprecated`, reasoning via model-plane
- **iw-mcp** — `deprecated`, superseded by canonical gateway

## Changes Made

### Added

1. **devin** MCP — Engineering co-pilot surface
   - Required by `always_loaded` in engineering profile
   - Owner plane: `engineering`
   - State: `available`

### Modified

None — all existing MCPs retained.

## Verification

### Config Validity

```bash
# Validate JSON syntax
jq empty .cursor/mcp.json
# ✅ Valid JSON

# Count configured servers
jq '.mcpServers | length' .cursor/mcp.json
# 25 servers
```

### Profile Alignment

```bash
# Check always_loaded coverage
jq -r '.always_loaded[]' config/profiles/engineering.json | while read mcp; do
  if jq -e ".mcpServers.\"$mcp\"" .cursor/mcp.json > /dev/null 2>&1; then
    echo "✅ $mcp"
  else
    echo "❌ MISSING: $mcp"
  fi
done
```

**Result**: All 11 `always_loaded` MCPs present ✅

## Next Steps

With all required MCPs now configured:

1. ✅ MCP surface synchronized with canonical registry
2. ⏭️ Proceed with service binding optimization
3. ⏭️ Migrate `apps/web` REST calls to `useAssembledRoute` hook
4. ⏭️ Run typecheck and tests to verify compatibility

## References

- Canonical registry: `config/capabilities/mcp-global.json` (77 total servers)
- Engineering profile: `config/profiles/engineering.json`
- MCP surface: `.cursor/mcp.json` (25 configured servers)
- Secret hierarchy: `docs/canonical/27-SECRET-REFERENCE-HIERARCHY.md`
- Host identity: `docs/canonical/26-HOST-IDENTITY-FEDERATION.md`

---

**Evidence**: MCP configuration complete and aligned with engineering profile requirements.  
**Status**: Ready for service binding optimization.  
**Next**: Migrate `apps/web` to `useAssembledRoute` pattern.
