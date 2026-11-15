# platform-config Worker deploy validation (TEST gateway)

**Purpose:** Prove Cloudflare Worker upload no longer fails with `fileURLToPath` / `import.meta.url` undefined (code 10021).

| Field | Value |
| --- | --- |
| branch | `fix/platform-config-worker-deploy` |
| worker | `gateway-test` |
| outcome | Upload succeeded after lazy package-root resolution |
| version_id | `33a60e29-2591-492d-95fa-5a9834886a2b` |
| deploy proof | version_id above; full wrangler output retained operator-local (not committed — `*.log` gitignored) |

## Boundary

- Evidence records deploy validation only — not T1/T2/T3 tier certification.
- Deploy used `--allow-wrangler-warnings` for pre-existing `env.test` service-binding inheritance warnings.
