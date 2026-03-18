# MCP connector and Figma — test and deploy

**MCP** is exposed via the **integratewise-connector** worker. Gateway routes `/api/v1/connector/*` to it; the connector forwards `/tools`, `/invoke`, `/health`, `/config/mcp-server`, `/v1/mcp/*` to the MCP app (mcp-connector code).

## 1. Deploy the connector

From repo root:

```bash
./scripts/cloudflare-deploy-worker.sh connector production
```

Or from the service:

```bash
cd services/connector && pnpm exec wrangler deploy --env production
```

## 2. Secrets (production)

Set these in Cloudflare Dashboard (Workers & Pages → integratewise-connector → Settings → Variables and Secrets) or via wrangler:

| Secret                    | Purpose                                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **MCP_CONNECTOR_API_KEY** | Auth for MCP: `Authorization: Bearer <key>` or `X-MCP-Key: <key>`. Required for `/tools` and `/invoke`.                                  |
| **FIGMA_ACCESS_TOKEN**    | Figma Personal Access Token (Figma → Settings → Personal access tokens). Required for `figma.*` tools; if unset, Figma tools return 503. |

```bash
cd services/connector
pnpm exec wrangler secret put MCP_CONNECTOR_API_KEY --env production
pnpm exec wrangler secret put FIGMA_ACCESS_TOKEN --env production
```

## 3. Test MCP (tools list)

```bash
export MCP_CONNECTOR_API_KEY=your-key
./scripts/test-mcp-figma.sh
```

Uses `BASE_URL=https://gateway.integratewise.ai` by default. Script runs `GET /api/v1/connector/tools` and, if `FIGMA_FILE_KEY` is set, `POST /api/v1/connector/invoke` for `figma.get_file`.

## 4. Test Figma invoke

Use a Figma file key from a file you can access with your token (e.g. from the file URL: `figma.com/design/<file_key>/...`):

```bash
export MCP_CONNECTOR_API_KEY=your-key
export FIGMA_FILE_KEY=your-figma-file-key
./scripts/test-mcp-figma.sh
```

## 5. Local dev

Copy `services/connector/.dev.vars.example` to `services/connector/.dev.vars` and set `MCP_CONNECTOR_API_KEY` and optionally `FIGMA_ACCESS_TOKEN`. Then:

```bash
cd services/connector && pnpm exec wrangler dev
```

Test locally (connector on port 8787):

```bash
BASE_URL=http://localhost:8787 MCP_CONNECTOR_API_KEY=your-key ./scripts/test-mcp-figma.sh
```
