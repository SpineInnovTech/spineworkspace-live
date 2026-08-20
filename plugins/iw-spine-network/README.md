# IW-Spine-Network Plugin

This is the OpenAI ChatGPT/Codex adapter for the host-neutral IntegrateWise
Spine Network distribution. OpenAI is one supported channel; the canonical MCP
server and 19-tool public contract are shared with every host adapter.

## What is public

- The plugin manifest and its connection to `https://mcp.integratewise.ai/mcp`.
- The approved semantic MCP tools exposed by the server.
- User-facing workflow guidance in `skills/`.

Other host adapters ship with the public npm package under
`packages/spine-network/hosts/`. They do not duplicate the MCP server.

## What remains private

- One-Auth's identity, membership, consent, and token-issuance implementation.
- The Spine schema and canonical data plane.
- Managed connector credentials, connector execution, LLM provider routing,
  policy evaluation, Governance, Hermes, and the MCP Pool.

## Authentication model

ChatGPT and Codex act as OAuth clients. The MCP resource server advertises
One-Auth at `https://auth.integratewise.ai`; One-Auth binds authorization to an
authenticated user, an active workspace membership, explicit consent, and
narrow scopes. The Gateway derives tenant and workspace authority server-side.

No client may provide a tenant identifier as an authority claim.

## Local validation

```sh
python3 /Users/nirmal/.codex/skills/.system/plugin-creator/scripts/validate_plugin.py plugins/iw-spine-network
node scripts/validate-openai-plugin-readiness.mjs
```

This plugin package can be locally connected in ChatGPT Developer Mode only
after a real MCP connection ID has been registered. The production directory
submission is blocked until the readiness checks in
[`docs/deployment/IW_SPINE_NETWORK_OPENAI_PLUGIN_RELEASE.md`](../../docs/deployment/IW_SPINE_NETWORK_OPENAI_PLUGIN_RELEASE.md)
are evidenced.
