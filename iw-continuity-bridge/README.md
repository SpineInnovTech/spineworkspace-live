# IW-Continuity-Bridge

**Status: private alpha.** This is an internal distribution artifact for the
semantic continuity facade in IntegrateWise. It packages continuity as a small
set of role-aware work entry points; it is not the IntegrateWise platform and
it is not a public marketplace plugin.

The bridge lets an approved client ask for prepared work, context, changes,
relationships, action plans, and governed handoffs. It never grants raw
platform memory, unrestricted tenant state, credentials, or an agent's private
reasoning.

## Release boundary

Do **not** publish this artifact to a public marketplace or enable open dynamic
client registration. Public release is blocked until tenant membership
authorization is enforced server-side for every OAuth session and context
exchange. A tenant identifier supplied by a client is not authority.

Private-alpha use requires a whitelisted tenant, an approved client, a
server-resolved actor, and the scopes/policies required by the requested
operation.

## Contents

- `mcp/continuity-bridge.manifest.json` — facade contract and tool inventory.
- `skills/use-my-continuity/SKILL.md` — concise operating guidance for an AI
  client that uses the facade.
- `starters/continuity-entry-points.md` — product-level invocation patterns.
- `evaluations/` — contract fixtures for orientation, preparation, and bounded
  exchange behavior.

## Product boundary

The **platform** owns canonical work state, policy, governance, orchestration,
and execution. The **IntegrateWise User Workbench** owns the human experience.
The bridge is only the access/distribution boundary that projects the smallest
permitted continuity view into an approved client.

Use the semantic facade tools in the manifest. Do not substitute low-level
database, connector, or memory APIs for product workflows.
