# Platform workflow browser fixtures

Run with Node 22 after installing the repository's pinned dependencies and a Playwright-compatible Chrome browser:

```sh
node scripts/verification/platform-workflows/run.mjs /absolute/path/to/proof-output
```

The runner copies the actual Console into a disposable local directory, excludes environment files, strips live credentials with the shared verification environment, and starts a synthetic Gateway on an available loopback port. Browser requests to other origins are blocked. Its fixture-only Next configuration disables persistent Webpack caches. The temporary application directory is removed when the owned processes stop; proof JSON, logs and the graph screenshot remain in the output directory.

The proof renders all 22 former placeholder panels, the Configuration list/version and personal Activation panels, and exercises twelve workflow groups. These include reload/readback, policy changes, operator incidents, intake controls, intelligence settings, developer receiver delivery controls, mobile layout, and the name-only Configuration lifecycle through draft, validation, impact preview, apply, separate readback and an unapplied rollback draft. Personal intake starts with an existing grant and Work, distinguishes queued from verified, reads the exact receipt after reload, and follows the return link to Twin with the same Work and only GET requests. Screenshots capture Configuration after observation and the personal Work after return. It does not call a provider, apply a remote migration, publish a service or run paid CI.

This proves Console/BFF interaction with the documented owner contracts. Separate real-handler SQLite/PostgreSQL tests establish durable writes, authorization, recovery and independent owner reads. Synthetic owner responses are not production or live provider evidence.
