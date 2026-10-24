# SpineWorkspace public site

`apps/marketing` owns `spineworkspace.com` and `www`; the 22 apex pages explain the product and handle inquiries. Product, Solutions and Pricing sit beside Get started. Solutions and the footer link directly to the thirteen public domain roots, which are owned by `apps/web` on its existing Worker. Old `/solutions/*` URLs are compatibility entries, not separate landing implementations.

The shared domain catalog and IA determine destinations. Domain roots contain specific features, the registered Workbench capture, the existing workspace pricing calculation and domain-aware login. Hostnames request context; verified membership supplies authority.

Public UI uses the shared brand tokens, scoped typography, Magic UI cards and actual frontend captures. The homepage and Workbench page lead with a full-width, selectable dashboard/canvas/table/pipeline/editing gallery. Editing captures show unsaved drafts; Canvas captures retain the actual live-updates-unavailable state. Every capture has fictional-data labels and provenance in `public/images/workbench/current/provenance.json`. Retired preview folders, reconstructed dashboards, lens-door implementations and their obsolete catalogs were removed from the active source tree; Git history preserves them. Public styling has one component stylesheet (`components/product-site.css`) and one minimal foundation entry (`app/globals.css`).

Run `pnpm --filter @spineworkspace/marketing test`, `typecheck`, `build` and `test:e2e` in a normal installed workspace. The browser suite checks actual capture galleries, responsive layouts, the thirteen-domain menu, pricing inquiry context, metadata and temporary redirects. `MARKETING_BASE_URL` targets an already built local server; `PLAYWRIGHT_EXECUTABLE_PATH` selects a locally installed browser. The local capture harness is `node scripts/capture-public-workbench.mjs` from the repository root after building web.

Publication and boundaries: [24 October evidence](../../docs/evidence/2026-10-24/public-domain-entry.md). User and deployment authorization remain separate from fictional screenshot capture.
