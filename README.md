# SpineWorkspace surfaces

Portfolio, the public marketing site, and the domain workbench definitions.
These three trees moved out of `spineworkspace-live` so product `main` keeps
the Workbench application, Platform Console, and runtime services.

| Path | Package | What it is |
| --- | --- | --- |
| `apps/portfolio` | `@spineworkspace/portfolio` | Public portfolio |
| `apps/marketing` | `@spineworkspace/marketing` | Public marketing site and solution doors |
| `packages/workbenches` | `@spineworkspace/workbenches` | Domain workbench definitions |

`apps/web` in `spineworkspace-live` is the product Workbench and stays there.
The `apps/web` and `apps/platform` directories in this repo hold route
snapshots only, so marketing tests can prove host ownership without the
applications or their account identifiers.

`packages/design-system`, `packages/config`, and `packages/workbench-config`
are snapshots so this repo can install and test. The canonical copies remain
in `spineworkspace-live`. `workbench-config` in this snapshot inlines the
small platform-surface binding type instead of depending on
`@spineworkspace/contracts`.

Source commit: see `SOURCE_SHA`.

This repository is not a production deploy target. DNS and the Cloudflare
worker `spineworkspace-marketing` stay where they are until a separate
publication retargets them.
