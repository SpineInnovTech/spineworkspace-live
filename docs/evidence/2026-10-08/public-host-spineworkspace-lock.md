# Public host lock — spineworkspace.com

**Date:** 2026-10-08
**Lane:** tree only. Not live until commit + deploy.

## Lock

| Layer | Name |
| --- | --- |
| Parent | Spine InnovLabs |
| Product | SpineWorkspace |
| Public hosts | `*.spineworkspace.com` |
| MCP | `https://mcp.spineworkspace.com/mcp` |
| Retired | `integratewise.ai` (compiler-rejected) |

Cloudflare inventory IDs such as `integratewise-hermes-test` are not renamed.

## Tree proof

- Architecture-boundary checker pass
- Public-host tests 4/4

These do not prove the deployed gateway.
