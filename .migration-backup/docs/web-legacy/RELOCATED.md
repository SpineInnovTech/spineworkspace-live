# Relocated from `apps/web/public/docs` (2026-10-06)

This tree used to live under `apps/web/public/docs`, which made every file —
internal runbooks, SQL migrations, commercial/IP material, status reports —
a publicly served static asset of the web app (`/docs/**`) on every web host.

It now lives here, outside any served or published location:

- not under `apps/web/public/` (static assets), and
- not under `apps/docs/` (the Mintlify-published docs site).

Nothing here is a source of truth (canonical docs are under `docs/canonical/`).
`apps/web/public-assets.guard.test.ts` fails the build if docs or other
non-public files are added back under `apps/web/public/`.
