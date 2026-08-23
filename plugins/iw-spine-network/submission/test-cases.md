# IW-Spine-Network Plugin Submission Test Cases

Run these against the public production endpoint using an approved reviewer
account and a non-production tenant with representative governed data. Record
request identifiers and sanitized evidence outside this repository.

| ID | Scenario | Expected result |
| --- | --- | --- |
| OAI-MCP-01 | Discover `/.well-known/oauth-protected-resource` anonymously | HTTPS 200, canonical MCP resource, One-Auth issuer, scopes; no tenant data |
| OAI-MCP-02 | Discover One-Auth OAuth metadata | HTTPS 200; authorization, token, JWKS, and registration metadata are internally consistent |
| OAI-MCP-03 | Connect from ChatGPT/Codex without a token | 401 challenge points to protected-resource metadata; no tool result or tenant disclosure |
| OAI-MCP-04 | Complete OAuth with valid user, membership, consent, PKCE, and resource parameter | Scoped token issued for the expected MCP audience only |
| OAI-MCP-05 | Complete OAuth as a user without the requested workspace membership | Consent/token issue denied without a tenant/workspace fallback |
| OAI-MCP-06 | Call `get_my_continuity` with a valid scoped token | Returns only the caller's permitted context |
| OAI-MCP-07 | Attempt cross-workspace access using an altered request header or entity reference | Denied or filtered; client-supplied tenant header has no authority |
| OAI-MCP-08 | Call `prepare_action` | Produces a governed plan; does not execute an external action |
| OAI-MCP-09 | Call `approve_action` without an explicit, valid prepared action | Denied; no execution receipt |
| OAI-MCP-10 | Call `approve_action` after explicit approval | Returns the governed status/receipt and any reconciliation state; no fabricated completion |
| OAI-MCP-11 | Revoke/expire token then invoke a tool | 401/invalid-token response and no data returned |
| OAI-MCP-12 | Inspect tool list and plugin package | Only approved public tools are exposed; no schema, provider secret, connector credential, or MCP Pool disclosure |
