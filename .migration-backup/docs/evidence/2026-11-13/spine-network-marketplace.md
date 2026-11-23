# Spine Network MCP marketplace availability

Date: 2026-11-13

## What changed

The gateway connector catalog now includes the published Spine Network MCP connector on every catalog response. The platform marketplace renders that row in a Published section and does not offer Connect or Nango setup for it.

## What this does not prove

- No production Worker was published.
- No marketplace installation or tool call was executed.
- The Lovable editor still reads this catalog through `GET /api/v1/connectors/catalog?view=marketplace`. Local Lovable dev uses its own `/mcp` server when `SPINE_NETWORK_MCP_URL` points there. That app was not deployed from this change.

## Check

Gateway marketplace catalog test asserts the connector id, name, `available` status, published endpoint, and that authorization stays false. A local URL override is covered by the same test. Platform catalog tests assert the row stays visible and cannot start a personal connection.
