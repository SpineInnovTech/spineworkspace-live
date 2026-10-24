# Cloud deployment access recovery

The editor's `.cursor/mcp.json` does not itself attach connector tools to a Codex
cloud task. A connector mention also does not establish that tools are callable.
Check the session's actual tools and verify account access read-only before deployment.
GitHub access already works through the platform's scoped HTTPS authentication.

The repository requires secrets to be accessed through Infisical MCP. A direct
stdio MCP client provides a supported diagnostic when editor tools are unavailable.
It exposes only project/secret listing, masks secret values, and calls only the
project-list tool. It does not retrieve deployment credentials or publish anything.

## Installation and check

Use the repository's pinned Node 22 toolchain. Install outside the checkout so the
application manifests and lockfile stay unchanged:

```bash
npm install --prefix /workspace/.tools/infisical-mcp --cache /workspace/.cache/npm --no-audit --no-fund @infisical/mcp@0.0.24
node scripts/check-infisical-access.mjs
```

For another installation location, set `INFISICAL_MCP_ROOT` to that package prefix.
The client resolves the SDK and MCP server from the prefix. No credentials belong
in commands, repository files, chat, logs or screenshots.

Provide an existing authorized authentication binding through secure environment
settings. For access-token authentication, use `INFISICAL_AUTH_METHOD=access-token`
and `INFISICAL_TOKEN` (a personal or machine-identity access token accepted by MCP).
For universal auth, use `INFISICAL_AUTH_METHOD=universal-auth`,
`INFISICAL_UNIVERSAL_AUTH_CLIENT_ID` and `INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET`.
No credentials need rotating for this preparation.

The default host is `https://app.infisical.com`; an authorized deployment can set
`INFISICAL_HOST_URL` for its actual region/self-hosted service and allow that exact
HTTPS destination. The environment draft currently declares `INFISICAL_TOKEN` for
`app.infisical.com` and the access-token settings. Saving the draft does not supply
authentication, apply runtime changes or publish the environment.

Exit 0 means the server reported successful project listing; exit 2 means missing
or invalid authentication configuration; exit 3 means connection, permission or
API failure. Only status metadata is printed. A project-list success does not
prove permission to a particular secret or to Cloudflare/Neon.

## Current boundary

The installed MCP package and missing-authentication diagnostic were verified.
Vault authentication, the target project, Cloudflare/Neon access and live deployment
remain unverified. Confirm the vault/project identity before retrieving the correct
account credential through MCP. Do not reuse an unrelated ambient Cloudflare token.
The active environment policy is dev/prod only. Historical TEST instructions in
`docs/operations/cloudflare-workers-builds-e2e01.md` are retained as evidence, not
as an active release sequence. Frontend activation uses the existing manual
GitHub frontend workflow and its immutable-source/version/rollback guards.
