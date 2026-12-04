# Public packages and the MCP Registry

SpineWorkspace publishes a small, deliberate set of developer interfaces to public npm under **Apache-2.0**, so
applications outside this repository (the Lovable apps, customer applications, AI hosts) install shared code instead of
copying it. Product implementations stay proprietary and private. The boundaries are
[ADR-2026-11-26-03](../canonical/adr/ADR-2026-11-26-03-six-applications-ecosystem-layer-tenant-connections.md) decision
4, enforced by `config/packages/public-packages.json`. Everything else in `packages/` stays internal.

**Public, Apache-2.0:**

| Package                                | Replaces                                         | Use                                                                                                   |
| -------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `@spineworkspace/contracts`            | sync `contracts`, `mcp-registry-contracts`       | Platform and integration contracts, 11 entry points                                                   |
| `@spineworkspace/gateway-sdk`          | sync `gateway-sdk` (vendored in account-success) | Legacy Gateway client and the frozen Spine tool contract; to be folded into `sdk` if it duplicates it |
| `@spineworkspace/connector-contracts`  | sync `integration-contracts` (vendored)          | The four independent connection facts                                                                 |
| `@spineworkspace/projection-contracts` | sync `projection-contracts` (vendored)           | Projection, freshness, promotion and readiness types. **Held** until its security review is recorded  |
| `@spineworkspace/sdk`                  | —                                                | Governed client for applications built anywhere, including `client.marketplace()`                     |
| `iw-spine-network`                     | —                                                | Spine Network MCP local client (stdio). 1.0.0 has been on npm since 2026-08-20; 1.1.0 is prepared     |

**Private, proprietary, never on public npm:**

| Package                         | Note                                                                 |
| ------------------------------- | -------------------------------------------------------------------- |
| `@spineworkspace/design-system` | Product UI implementation. Its `package.json` says `"private": true` |
| `@spineworkspace/spine-schema`  | Internal schema. Its `package.json` says `"private": true`           |

External applications can reach these only through a private registry (npm organization private packages or another
registry), which is not chosen yet. Until then, the Lovable apps keep their synced copies of these two.

## Check (any machine, no login)

```bash
pnpm release:packages:check
```

For each package it builds, runs `pnpm pack` (which applies `publishConfig` and turns `workspace:` ranges into versions),
and refuses the package if:

- an entry point it declares is missing from the tarball;
- a dependency is an unpublished internal package or a `workspace:` range;
- it ships secrets, tests or sources next to `dist`;
- the license is not Apache-2.0, there is no LICENSE file, or public access or the repository field is wrong;
- a package in `private` lacks `"private": true` in its own `package.json`, or is also listed for publication.

A package with a `hold` is checked but skipped when publishing, with its reason printed.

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

The public packages are Apache-2.0. Each one ships a `LICENSE` file with the license text.

The licenses of their runtime dependencies were reviewed on 2026-11-26, and all are compatible:

| Dependency                  | License    | Used by                                                |
| --------------------------- | ---------- | ------------------------------------------------------ |
| `zod`                       | MIT        | `contracts`, `connector-contracts`, `iw-spine-network` |
| `@modelcontextprotocol/sdk` | MIT        | `iw-spine-network`                                     |
| `typescript` (peer)         | Apache-2.0 | `contracts`                                            |

**Source review point for the founder.** `contracts` compiles in source from two internal packages:
`@spineworkspace/types` and `@spineworkspace/context-contracts`. Publishing `contracts` under Apache-2.0 also releases
those inlined parts under Apache-2.0. Confirm that before the first publish, or move what should stay private out of
the inlined types.
