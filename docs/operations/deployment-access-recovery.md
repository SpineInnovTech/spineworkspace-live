# Cloud deployment access recovery

The editor's `.cursor/mcp.json` does not itself attach connector tools to a Codex
cloud task. A connector mention also does not establish that tools are callable.
Check the session's actual tools and verify account access read-only before deployment.
GitHub access already works through the platform's scoped HTTPS authentication.

The repository requires secrets to be accessed through Infisical MCP. A direct
stdio MCP client provides a supported diagnostic when editor tools are unavailable.
It exposes only the read tool needed by the probe and masks secret values. The
default checks project listing; `--secret NAME` checks permission to a specific
secret without displaying its value. Neither mode publishes anything.

## Installation and check

Use the repository's pinned Node 22 toolchain. Install outside the checkout so the
application manifests and lockfile stay unchanged:

```bash
npm install --prefix /workspace/.tools/infisical-mcp --cache /workspace/.cache/npm --ignore-scripts --no-audit --no-fund @infisical/mcp@0.0.24
node scripts/check-infisical-access.mjs
node scripts/check-infisical-access.mjs --secret NEON_CZ_TEST_DATABASE_URL
```

For another installation location, set `INFISICAL_MCP_ROOT` to that package prefix.
The client resolves the SDK and MCP server from the prefix. No credentials belong
in commands, repository files, chat, logs or screenshots.

Provide an existing authorized authentication binding through secure environment
settings. For access-token authentication, use `INFISICAL_AUTH_METHOD=access-token`
and `INFISICAL_TOKEN` (a personal or machine-identity access token accepted by MCP).
For universal auth, use `INFISICAL_AUTH_METHOD=universal-auth`,
`INFISICAL_UNIVERSAL_AUTH_CLIENT_ID` and `INFISICAL_UNIVERSAL_AUTH_CLIENT_SECRET`.
The current managed environment binds its access credential as
`INFISICAL_API_TOEKN`. The probe accepts that existing spelling, as well as
`INFISICAL_API_TOKEN`; `INFISICAL_TOKEN` takes precedence. It reports the selected
variable's name, never its value. Only the selected authentication method's
credentials reach the MCP child; managed proxy and CA settings are preserved.

This is the credential used to open Infisical. Updating a similarly named secret
inside the vault cannot update the Cloud Environment's authentication binding.
If access expires, save the replacement in the Cloud Environment's secure secret
settings and apply it to the runtime. Do not paste credentials into chat or shell
arguments. An OpenAI app connection and a Cloud Environment binding are separate
access paths; confirm which one this chat can actually call.

The default host is `https://app.infisical.com`; an authorized deployment can set
`INFISICAL_HOST_URL` for its actual region/self-hosted service and allow that exact
HTTPS destination. Saving a draft does not establish that the running environment
uses the replacement credential. Managed secret placeholders must stay behind
their configured proxy; do not disable the proxy or TLS verification.

The scoped probe defaults to `iw-providers`
(`6b21acb7-79c9-48bf-82e7-bf1a4dc9c031`), environment `prod`, path `/`, consistent
with `config/environments/test.yaml`'s vault mapping. The TEST database is selected
by `NEON_CZ_TEST_DATABASE_URL`, not by switching to the production database.
`INFISICAL_PROJECT_ID`, `INFISICAL_ENV`, and `INFISICAL_PATH` can select another
authorized vault scope.

Exit 0 means the requested read succeeded; exit 2 means missing
or invalid authentication configuration; exit 3 means connection, permission or
API failure. Only status metadata is printed. A project-list success does not
prove permission to a particular secret or to Cloudflare/Neon. Failure categories
distinguish credential expiry, authentication, permissions and transport errors.
They do not establish whether a rejection originated at Infisical or its proxy.

## Current boundary

On 2026-10-27 the official MCP server starts and advertises the restricted read
tool. The request for `NEON_CZ_TEST_DATABASE_URL` fails with an expiry error using
the managed `INFISICAL_API_TOEKN` binding. Its value was not printed. A new key
saved inside Infisical has not updated this environment's binding. The platform
tool inventory and plugin search exposed no callable Infisical connector in this
chat; that does not establish whether the user's connection exists elsewhere.

Cloudflare metadata independently confirms production Hyperdrive
`41b0649f6f274b589bccc9d2e6690637` and the deployed Spine Worker's matching binding.
The TEST Hyperdrive is absent. Production must not substitute for the isolated
TEST database. See [verification evidence](../evidence/2026-10-27/hyperdrive-vault-access-recovery.md).
After the scoped vault read succeeds, resume the TEST sequence in
`docs/operations/cloudflare-workers-builds-e2e01.md`.
