# Developer integration inventory

Date: 2026-12-02
Status: In progress
Trace: SPINE-OPS

Parsed `.mcp.json` and `.cursor/mcp.json`: 27 unique MCP servers (22 remote, 5 stdio), one duplicate
endpoint, and **zero Bitbucket or Bitbucket Pipelines entries**. Seven required developer categories
have no entry at all. Nothing was invoked, so every entry remains evidence level 1.

Dev MCP still requires `GITHUB_TOKEN` and a development branch prefix, which contradicts the
Bitbucket-canonical, main-only policy; that reconciliation is outstanding in code.

Machine-readable inventory: `config/developer-integrations.json`. Full analysis:
[developer integration inventory](../../operations/developer-integration-inventory-2026-12-02.md).

No credential was read, no server was called, and no configuration was changed.
