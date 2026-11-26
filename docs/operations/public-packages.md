# Public packages and the MCP Registry

SpineWorkspace publishes a small, deliberate set of packages to public npm, so applications outside this repository
(the Lovable apps, customer workbenches, AI hosts) install shared code instead of copying it. The set is
`config/packages/public-packages.json`; everything else in `packages/` stays internal.

| Package                                | Replaces                                         | Use                                                                              |
| -------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------- |
| `@spineworkspace/contracts`            | sync `contracts`, `mcp-registry-contracts`       | Platform and integration contracts, 11 entry points                              |
| `@spineworkspace/gateway-sdk`          | sync `gateway-sdk` (vendored in account-success) | Legacy Gateway client and the frozen Spine tool contract                         |
| `@spineworkspace/connector-contracts`  | sync `integration-contracts` (vendored)          | The four independent connection facts                                            |
| `@spineworkspace/projection-contracts` | sync `projection-contracts` (vendored)           | Projection, freshness, promotion and readiness types                             |
| `@spineworkspace/design-system`        | sync `design-system`                             | Tokens, primitives, components. Non-Next apps import `/primitives`               |
| `@spineworkspace/sdk`                  | —                                                | Governed client for workbenches built anywhere, including `client.marketplace()` |
| `@spineworkspace/spine-schema`         | —                                                | Spine v1 schema                                                                  |
| `iw-spine-network`                     | —                                                | Spine Network MCP local client (stdio); already on npm at 1.0.0                  |

## Check (any machine, no login)

```bash
pnpm release:packages:check
```

For each package it builds, runs `pnpm pack` (which applies `publishConfig` and turns `workspace:` ranges into versions),
and refuses the package if:

- an entry point it declares is missing from the tarball;
- a dependency is an unpublished internal package or a `workspace:` range;
- it ships secrets, tests or sources next to `dist`;
- the license, public access or repository field is wrong.

It then installs all the tarballs into an empty project, as an outside app would, and imports every entry point.

## Publish (your machine, once logged in)

1. **Create the npm organization** (one time). The `@spineworkspace` scope does not exist on npm yet ("Scope not found"
   on 2026-11-26), so every `@spineworkspace/*` publish fails until it does. Create the free organization named
   `spineworkspace` at <https://www.npmjs.com/org/create> while signed in as the account that will publish.
2. From an up-to-date `main`:

   ```bash
   git checkout main && git pull
   ```

   ```bash
   pnpm install
   ```

   ```bash
   pnpm release:packages:publish
   ```

The publish command reruns every check, then refuses to continue unless:

- the checkout is clean and on `main`;
- `npm whoami` succeeds;
- the organization exists.

It publishes, with `pnpm publish --access public`, each version that is not yet on npm, and skips the rest. A
published version is never overwritten: to change a package, raise its version.

## List Spine Network in the MCP Registry

Run this after `iw-spine-network@1.1.0` is on npm, because the registry checks that the package's `mcpName` matches.
The listing is `packages/spine-network/server.json`, named `com.spineworkspace/spine-network`. It names the remote
server `https://mcp.spineworkspace.com/mcp`, which uses One Auth OAuth, and the npm package for hosts that start a
process. The `com.spineworkspace` namespace is proved by a DNS TXT record on the apex `spineworkspace.com`.

```bash
brew install mcp-publisher
```

```bash
openssl genpkey -algorithm Ed25519 -out mcp-registry-key.pem
```

```bash
echo "v=MCPv1; k=ed25519; p=$(openssl pkey -in mcp-registry-key.pem -pubout -outform DER | tail -c 32 | base64)"
```

1. Add the printed value as a TXT record on `spineworkspace.com` (apex, not a subdomain) in Cloudflare DNS.
2. Store `mcp-registry-key.pem` in Infisical. It is the key for every future registry update.
3. Then:

```bash
MCP_PRIVATE_KEY="$(openssl pkey -in mcp-registry-key.pem -noout -text | sed -n '/priv:/,/pub:/p' | sed '1d;$d' | tr -d ' :\n')" mcp-publisher login dns --domain spineworkspace.com
```

```bash
cd packages/spine-network && mcp-publisher publish
```

Verify:

```bash
curl -s "https://registry.modelcontextprotocol.io/v0.1/servers?search=com.spineworkspace/spine-network"
```

## Consuming the packages from a Lovable app

Replace each vendored copy (`vendor/packages/*`) with the npm package listed against its sync id above. The one-way
`spine-sync` lock then records a package version instead of a content hash. The marketplace is read with
`@spineworkspace/sdk`:

```ts
import { createPlatformClient } from "@spineworkspace/sdk";

const client = createPlatformClient({ baseUrl: "https://gateway.spineworkspace.com" });
const marketplace = await client.marketplace(); // public; a listing is never a connection
```

## License

Every public package is `UNLICENSED`: the code is visible, but no rights are granted. That is the conservative default
and can be relaxed later. A permissive license (Apache-2.0) for the integration surface (`sdk`, `contracts`,
`gateway-sdk`, `spine-schema`, `iw-spine-network`) is a founder decision to make before customers build on it.
