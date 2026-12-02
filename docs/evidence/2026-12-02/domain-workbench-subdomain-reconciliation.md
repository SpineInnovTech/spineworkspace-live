# Domain Workbench subdomains — reconciliation, 2026-12-02

Read back from the Cloudflare API for zone `spineworkspace.com` (`e400477f3fc2b13a70dd3d63407ce21b`) and
account `3b815e3cd31a7ce892c2c65ea8873387`. Read-only: nothing was created, moved or deleted.

## Headline

**The 13 domain Workbench hostnames do not serve domain Workbenches.** Where they exist, six of them are
attached to the Marketing Worker.

| Proposed subdomain | DNS | Worker behind it |
| --- | --- | --- |
| `sales.spineworkspace.com` | AAAA `100::` proxied | **`spineworkspace-marketing`** |
| `revops.spineworkspace.com` | AAAA `100::` proxied | **`spineworkspace-marketing`** |
| `account-success.spineworkspace.com` | AAAA `100::` proxied | **`spineworkspace-marketing`** |
| `finance.spineworkspace.com` | AAAA `100::` proxied | **`spineworkspace-marketing`** |
| `legal.spineworkspace.com` | AAAA `100::` proxied | **`spineworkspace-marketing`** |
| `support.spineworkspace.com` | AAAA `100::` proxied | **`spineworkspace-marketing`** |
| `platform.spineworkspace.com` | AAAA `100::` proxied | `spineworkspace-platform` |
| `fabric.spineworkspace.com` | AAAA `100::` proxied | **none attached** |
| `executive.spineworkspace.com` | missing | — |
| `marketing-workbench.spineworkspace.com` | missing | — (marketing uses `marketing-site` / `marketing`) |
| `operations.spineworkspace.com` | missing | `ops.spineworkspace.com` exists instead |
| `product.spineworkspace.com` | missing | `business-intelligence` / `productengineering` exist instead |
| `engineering.spineworkspace.com` | missing | `productengineering.spineworkspace.com` exists instead |
| `people.spineworkspace.com` | missing | `humanresources.spineworkspace.com` exists instead |

Six hostnames resolve to marketing, five don't exist, one (`fabric`) has a record and no Worker, and only
`platform` points at a real Platform Worker.

## What else the zone shows

- 71 routing records, **0 Worker routes**, **46 Worker custom domains**. Routing is entirely via custom domains,
  not route patterns.
- Shared surfaces that *are* wired: `admin` → `spineworkspace-admin`, `app` → `spineworkspace-web`,
  `marketplace` → `spineworkspace-web`, `twin` → `spineworkspace-twin-orchestrator`,
  `mcp` → `spineworkspace-mcp-connector`, `gateway` → `spineworkspace-gateway`,
  `watcher` → `folder-watcher-prod`, `watcher.dev` → `spineworkspace-folder-watcher`.
- `auth` → `spineworkspace-gateway`, not a separate One Auth application.
- `docs` has a DNS record and no Worker.
- Extra hostnames that are not in the final topology: `business-cockpit`, `spineos`, `zerocustomer`,
  `founder`, `founderops`, `personal`, `accounts`, `book-of-records`, `org-memory`, `orgmemory`,
  `portfolio`, `cs`, `service`, `tools`, `dev`, `test`.

## What this does not establish

- Whether the marketing Worker serves a placeholder or a 404 at those six hostnames. Not probed here; a request
  per hostname would answer it.
- Which of the extra hostnames are live products, legacy, or parked.
- Any intent behind `auth` being the Gateway: it may be an One Auth route inside the Gateway rather than a
  separate application.

## Implication for the final delivery

Nothing in the DNS blocks the topology — it mostly contradicts it. Making "13 domain Workbenches on their own
subdomains" true means, per domain: a real Workbench application (the shared framework plus domain config), a
Worker, a custom-domain attachment replacing the marketing binding, and One Auth callbacks. That is the build,
not a rename. Until then any claim that a domain Workbench is reachable at its subdomain is false: six serve
marketing, six are absent or unattached.
