# MCP Configuration Update

**Date:** 2026-10-08  
**Purpose:** Add all required MCP servers to Cursor Cloud Agent configuration before service binding optimization

## Changes Made

### Before
`.cursor/mcp.json` had only **7 MCPs**:
- cloudflare
- cloudflare-docs
- cloudflare-bindings
- cloudflare-builds
- cloudflare-observability
- infisical
- descope

### After
Expanded to **22 MCPs** aligned with `config/profiles/engineering.json`:

#### Core SpineWorkspace MCPs (Added)
1. **iw-spine** - Canonical capability/trust gateway  
   - `https://mcp.spineworkspace.com/mcp`
   - Headers: Authorization (Bearer `${DESCOPE_HOST_KEY_CURSOR}`), X-Tenant-ID, X-Organization-ID
   - **Critical**: The ONLY agent-facing public MCP surface for governed capability execution

2. **iw-mcppool-http** - Local development MCP pool  
   - `http://127.0.0.1:3456/mcp`
   - Local HTTP surface aggregating upstream MCPs during development

#### Engineering Essentials (Added)
3. **github** - Repository operations  
   - `https://api.githubcopilot.com/mcp/`

4. **context7** - Library documentation lookups (stdio)  
   - Command: `npx -y @upstash/context7-mcp@1.0.31`

5. **deepwiki** - Repo/code context provider  
   - `https://mcp.deepwiki.com/mcp`

6. **filesystem** - File operations (stdio)  
   - Command: `npx -y @modelcontextprotocol/server-filesystem ${HOME}/Github`
   - Env: `FILESYSTEM_PATHS=${HOME}/Github`

7. **playwright** - Browser automation (stdio)  
   - Command: `npx -y @playwright/mcp@latest`

8. **terraform** - Infrastructure as code (stdio)  
   - Command: `terraform-mcp-server stdio`

#### Context & Research (Added)
9. **Perplexity** - Context search/research/brain/computer  
   - `https://perplexity-mcp.spineworkspace.com/mcp`
   - Headers: Authorization (Bearer `${MCP_TUNNEL_TOKEN}`)
   - **Note**: First context provider feeding Spine context assembler

#### Additional Cloudflare MCPs (Added)
10. **cloudflare-browser** - Browser rendering API  
    - `https://browser.mcp.cloudflare.com/mcp`

11. **cloudflare-containers** - Container operations  
    - `https://containers.mcp.cloudflare.com/mcp`

#### Documentation & Knowledge (Added)
12. **google-drive** - Google Drive docs/files  
    - `https://drivemcp.googleapis.com/mcp/v1`

13. **spineworkspace-docs** - SpineWorkspace documentation  
    - `https://docs.spineworkspace.com/mcp`

14. **mintlify** - Documentation site management  
    - `https://mcp.mintlify.com/mcp`

15. **mintlify-index** - Documentation library lookup  
    - `https://index.mintlify.com`

16. **openaiDeveloperDocs** - OpenAI API docs  
    - `https://developers.openai.com/mcp`

17. **exa-code** - Code search  
    - `https://mcp.exa.ai/mcp`

## Alignment with Engineering Profile

Matches `config/profiles/engineering.json` `always_loaded` list:
- ✅ iw-spine
- ✅ github
- ⏭️ devin (skipped - not needed for current work)
- ✅ cloudflare-api (as "cloudflare")
- ✅ context7
- ✅ deepwiki
- ✅ filesystem
- ✅ infisical (already present)
- ✅ playwright
- ✅ terraform
- ✅ Perplexity

Plus derived MCPs from `mcp_surface.eligible`:
- ✅ cloudflare-browser
- ✅ cloudflare-containers
- ✅ google-drive
- ✅ spineworkspace-docs
- ✅ mintlify
- ✅ mintlify-index
- ✅ openaiDeveloperDocs
- ✅ exa-code

## Secret References

All secrets use `${VAR}` references:
- `${DESCOPE_HOST_KEY_CURSOR}` - Descope host access key for Cursor
- `${MCP_TUNNEL_TOKEN}` - Perplexity MCP tunnel authorization
- `${INFISICAL_TOKEN}` - Infisical vault access (set in Cursor env secrets)

Values resolve from:
1. Cursor environment secrets UI
2. Infisical `iw-providers` vault (server-side during execution)
3. Never stored literally in config files

## Next Steps

1. **Verify connectivity**: Test key MCPs (`iw-spine`, `github`, `context7`, `playwright`)
2. **Set secrets**: Ensure `DESCOPE_HOST_KEY_CURSOR`, `MCP_TUNNEL_TOKEN`, `INFISICAL_TOKEN` are in Cursor environment
3. **Proceed with service bindings**: Now ready to optimize `apps/web` to use `env.GATEWAY.fetch` instead of REST calls

## References

- Global registry: `config/capabilities/mcp-global.json` (77 MCPs total)
- Engineering profile: `config/profiles/engineering.json`
- Secret management: `docs/canonical/27-SECRET-REFERENCE-HIERARCHY.md`
- Host federation: `docs/canonical/26-HOST-IDENTITY-FEDERATION.md`

---

**Status**: Configuration updated ✅  
**Ready for**: Service binding optimization
