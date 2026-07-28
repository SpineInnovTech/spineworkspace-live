# Connector Marketplace Publishing

## Publication model

IntegrateWise uses three distinct publication surfaces. They serve different audiences and should not be collapsed into one registry.

| Surface                      | Purpose                                                                  | Current action                                                           |
| ---------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| IntegrateWise `/marketplace` | Customer discovery, activation, publication state, and connection state  | Published by this codebase                                               |
| ChatGPT Plugin Directory     | Discovery of the IW Continuity workflow package across ChatGPT and Codex | Package and submit after MCP review assets are complete                  |
| Official MCP Registry        | Protocol-level discovery of the versioned IntegrateWise MCP server       | Publish after runtime metadata and publisher authentication are verified |

## Owned marketplace

The page and API are deployed with the web application:

- UI: `/marketplace`
- Catalog API: `/api/marketplace/catalog`
- Stable manifest: `/marketplace/index.json`
- Legacy redirect: `/marketplace/spine`

The connector package catalog proves that an implementation exists in code. The Spine connector registry separately proves that the connector has been published for activation. This produces two truthful states:

- `available`: the Spine registry permits activation.
- `preview`: connector implementation metadata exists in code but has not passed the operational publication gate.

## ChatGPT Plugin Directory

OpenAI moved discovery from the App Directory to the Plugin Directory on July 9, 2026. Plugins are now the primary discovery container across ChatGPT and Codex. Public plugins are published to one universal directory; repo and local marketplaces remain authoring and testing sources.

The IntegrateWise submission should be one focused continuity plugin around the MCP-backed app and bundled workflow skills, rather than dozens of disconnected connector listings. A distributable plugin has a `.codex-plugin/plugin.json` manifest and may include skills plus an `.app.json` or `.mcp.json` MCP dependency.

Before submission, prepare:

- verified IntegrateWise business identity and Apps Management write access
- public MCP server URL, domain verification access, authentication details, CSP, and accurate tool metadata
- `readOnlyHint`, `openWorldHint`, and `destructiveHint` annotations for every tool
- plugin name, descriptions, logo, category, website, support URL, privacy policy, and terms
- starter prompts, five positive tests, three negative tests, country availability, and release notes

Submission and approval are completed through the OpenAI Platform plugin submission portal.

## Official MCP Registry

The official MCP Registry is currently in preview and publishes server metadata, not the server artifact. The IntegrateWise MCP runtime must first have a versioned package or valid remote-server declaration. Registry publication then requires:

1. A verified MCP name under an authorized namespace.
2. A schema-valid `server.json` matching the released server version.
3. Publisher authentication through GitHub or DNS.
4. `mcp-publisher publish` and verification through the registry API.

Do not publish a speculative `server.json` from the web marketplace. The manifest belongs with the actual MCP server package or runtime so its transport, authentication, version, and endpoint remain accurate.

## Release gate

Before changing a connector from `preview` to `available`:

- authentication flow is verified
- scopes and capability annotations are documented
- read/write behavior is classified
- revocation and credential ownership are confirmed
- ingestion and write-back paths have tests
- governance and audit events are emitted
- health checks and operational ownership are assigned

## Official references

- OpenAI plugin discovery: <https://help.openai.com/en/articles/20001256-plugins-in-codex>
- OpenAI plugin packaging: <https://developers.openai.com/plugins/build/plugins>
- OpenAI submission flow: <https://developers.openai.com/plugins/deploy/submission>
- OpenAI MCP review requirements: <https://developers.openai.com/plugins/deploy/app-review>
- Official MCP Registry: <https://registry.modelcontextprotocol.io/>
- MCP Registry publishing quickstart: <https://modelcontextprotocol.io/registry/quickstart>
