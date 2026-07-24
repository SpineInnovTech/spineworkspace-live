# Connector Marketplace Publishing

## Publication model

IntegrateWise uses three distinct publication surfaces. They serve different audiences and should not be collapsed into one registry.

| Surface | Purpose | Current action |
| --- | --- | --- |
| IntegrateWise `/marketplace` | Customer discovery, activation, publication state, and connection state | Published by this codebase |
| ChatGPT Plugin Directory | Discovery of the IW Continuity workflow package across ChatGPT and Codex | Prepare and submit after app review assets are complete |
| Official MCP Registry | Protocol-level discovery of the versioned IntegrateWise MCP server | Publish after remote-server metadata and publisher authentication are verified |

## Owned marketplace

The public page and API are deployed with the web application:

- UI: `/marketplace`
- Catalog API: `/api/marketplace/catalog`
- Stable manifest: `/marketplace/index.json`
- Legacy redirect: `/marketplace/spine`

The connector package catalog proves that an implementation exists in code. The Spine connector registry separately proves that the connector has been published for activation. This produces two truthful states:

- `available`: code or registry metadata is present and the Spine registry permits activation.
- `preview`: connector implementation metadata exists in code but has not passed the operational publication gate.

## ChatGPT Plugin Directory

As of July 2026, plugins are the primary discovery container for ChatGPT and Codex workflows. A plugin may include apps, skills, and app templates. The IntegrateWise submission should package the IW Continuity workflow around the MCP-backed app rather than submit dozens of disconnected connector listings.

Submission material must include:

- MCP connectivity and OAuth details
- directory name, description, icon, screenshots, and category
- privacy policy, terms, support contact, and data-use disclosure
- test prompts and reviewer instructions
- action-risk classifications and confirmation behavior
- country availability

Submission and approval are completed in the OpenAI Developer Platform and require publisher access.

## Official MCP Registry

The MCP Registry publishes metadata, not the server artifact. The IntegrateWise MCP runtime must first have a versioned package or valid remote-server declaration. Registry publication then requires:

1. A verified MCP name under an authorized namespace.
2. A schema-valid `server.json` matching the released server version.
3. Publisher authentication through GitHub or DNS.
4. `mcp-publisher publish` and verification through the registry API.

Do not publish a speculative `server.json` from the web marketplace. The manifest belongs with the actual MCP server package/runtime so its transport, authentication, version, and endpoint remain accurate.

## Release gate

Before changing a connector from `preview` to `available`:

- authentication flow is verified
- scopes and capability annotations are documented
- read/write behavior is classified
- revocation and credential ownership are confirmed
- ingestion and write-back paths have tests
- governance and audit events are emitted
- health checks and operational ownership are assigned
