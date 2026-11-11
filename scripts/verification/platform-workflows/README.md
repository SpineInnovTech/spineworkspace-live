# Platform workflow browser fixtures

Run with Node 22 after installing the repository's pinned dependencies and a Playwright-compatible Chrome browser:

```sh
node scripts/verification/platform-workflows/run.mjs /absolute/path/to/proof-output
```

The runner copies the actual Console into a disposable local directory, excludes environment files, strips live credentials with the shared verification environment, and starts a synthetic Gateway on an available loopback port. Browser requests to other origins are blocked. Its fixture-only Next configuration disables persistent Webpack caches. The temporary application directory is removed when the owned processes stop; proof JSON, logs and the graph screenshot remain in the output directory.

The proof renders all 22 former placeholder panels, the Configuration list/version and personal Activation panels, and exercises twelve workflow groups. These include reload/readback, policy changes, operator incidents, intake controls, intelligence settings, developer receiver delivery controls, mobile layout, and the name-only Configuration lifecycle through draft, validation, impact preview, apply, separate readback and an unapplied rollback draft. Personal intake starts with an existing grant and Work, distinguishes queued from verified, reads the exact receipt after reload, and follows the return link to Twin with the same Work and only GET requests. Screenshots capture Configuration after observation and the personal Work after return. It does not call a provider, apply a remote migration, publish a service or run paid CI.

This proves Console/BFF interaction with the documented owner contracts. Separate real-handler SQLite/PostgreSQL tests establish durable writes, authorization, recovery and independent owner reads. Synthetic owner responses are not production or live provider evidence.

For the separate read-only navigation readiness matrix:

```sh
node scripts/verification/platform-workflows/run.mjs /absolute/path/to/readiness-output --readiness
node --experimental-strip-types --test scripts/verification/platform-workflows/readiness-matrix.test.mjs
```

This mode derives all 59 destinations from the actual navigation catalogue, checks settled main-panel content, and records unavailable evidence separately from rendered content. It checks all customer sign-in gates and operator 404 boundaries, representative denied/unavailable owner responses, and an expired session during client navigation followed by full-page recovery. All browser mutations and non-loopback requests are blocked. Unimplemented API keys, domain roles and registry ownership remain explicit limitations; unmatched synthetic owner routes stay unavailable. The output is `platform-readiness-browser.json`. A rendered page is not a completed workflow or a live acceptance result. This mode runs separately from the twelve workflow groups above.

For the separate generic connection lifecycle proof:

```sh
node scripts/verification/platform-workflows/run.mjs /absolute/path/to/integration-output --integration-readiness
```

Only this disposable build aliases the Nango browser SDK to a local dialog fixture. It exercises pending, closed, cancelled, late and successful callback events, actual Console/BFF independent status reads, failed readback hiding stale authorization, and confirmed local access removal/reload. It also checks Account continuity revocation through exact detail/list readback, reload and safe retry after unavailable readback. The Gateway fixture changes synthetic state only. No actual Nango session, OAuth consent, provider access, provider revocation or production acceptance is proved. Output: `platform-integration-readiness-browser.json`, `platform-integration-unverified.png` and `platform-account-consent-revoked.png`.
