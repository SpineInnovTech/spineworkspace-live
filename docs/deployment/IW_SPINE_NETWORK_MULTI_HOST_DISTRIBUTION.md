# IW-Spine-Network Multi-Host Distribution

**Status:** package implementation complete; remote production activation and
individual marketplace publication remain evidence-gated.

## Decision

IW-Spine-Network is not an OpenAI-only connector and it is not a collection of
provider-specific MCP servers. It is one public MCP product boundary with thin
host adapters:

```text
OpenAI / Claude / Gemini / VS Code / Windsurf / Cursor / other MCP host
                               |
                     host-native adapter
                               |
              https://mcp.integratewise.ai/mcp
                               |
                 One-Auth -> Gateway -> governed services
```

The canonical remote transport is Streamable HTTP. OAuth is the public-user
authentication path. The npm stdio command is a bounded fallback for hosts that
cannot complete the remote OAuth MCP flow.

## Public package

`iw-spine-network` publishes:

- the stdio executable and TypeScript API;
- the frozen 19 semantic tool contract;
- host configuration templates;
- a machine-readable distribution manifest.

The OpenAI adapter remains in `plugins/iw-spine-network` because OpenAI has a
channel-native plugin manifest and skill packaging format. Every adapter points
to the same public MCP resource or invokes the same npm fallback.

## Private managed platform

The distribution must not contain:

- the Spine schema or canonical storage implementation;
- One-Auth signing material, membership logic, or token internals;
- managed connector credentials or connector execution code;
- MCP Pool internals;
- provider keys, routing policy, Governance internals, or Hermes internals.

One-Auth is publicly discoverable as an OAuth issuer, but its implementation is
not an npm package or host plugin. Connectors are managed behind the Gateway and
are reached only through approved semantic tools.

## Host matrix

| Host | Artifact | Preferred transport | Authentication |
| --- | --- | --- | --- |
| OpenAI ChatGPT/Codex | `plugins/iw-spine-network` | Remote HTTP | OAuth via One-Auth |
| Claude Code | `packages/spine-network/hosts/claude-code.mcp.json` | Remote HTTP | OAuth via One-Auth |
| Gemini CLI | `packages/spine-network/hosts/gemini-cli.settings.json` | Remote HTTP | OAuth via One-Auth |
| VS Code | `packages/spine-network/hosts/vscode.mcp.json` | Remote HTTP | OAuth via One-Auth |
| Windsurf | `packages/spine-network/hosts/windsurf.mcp.json` | Remote HTTP | OAuth via One-Auth |
| Cursor | `packages/spine-network/hosts/cursor.mcp.json` | npm stdio fallback | API key supplied as a host secret |
| Generic MCP | `generic-remote` / `generic-stdio` templates | Capability-dependent | OAuth preferred; API key fallback |

Host support means the configuration artifact is packaged and structurally
validated. It does not prove the production endpoint, OAuth discovery, client
registration, marketplace review, or a live governed action loop.

## Release gates

1. Run package typecheck, unit tests, distribution validation and dry-run pack.
2. Prove `https://mcp.integratewise.ai/mcp` and OAuth protected-resource
   discovery from outside the deployment account.
3. Prove One-Auth authorization-code + PKCE, resource/audience validation,
   membership, consent, token expiry and revocation.
4. Test every host with a reviewer tenant and record sanitized evidence.
5. Verify cross-workspace access is rejected and no client tenant selector is
   authoritative.
6. Prove prepare -> approval -> execution receipt -> reconciliation before
   making an executed-action claim.
7. Publish npm version 1.1.0 and submit channel-native marketplace artifacts
   only after their respective evidence gates pass.

## Commands

```sh
pnpm --dir packages/spine-network run typecheck
pnpm --dir packages/spine-network run test
pnpm --dir packages/spine-network run distribution:check
pnpm --dir packages/spine-network run pack:check
```
