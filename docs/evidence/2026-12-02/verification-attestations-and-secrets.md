# Verification attestations, consumption profiles and secret reconciliation

Date: 2026-12-02
Status: In progress
Trace: SPINE-VERIFY

## What this proves

- Attestation module maps a verification report onto six evidence levels and six predicates, and
  refuses to inflate either. `node --test scripts/verification/attestation.test.mjs` — 8/8 pass.
- The secret registry now declares every credential-shaped name the codebase references.
  `node scripts/validate/check-external-coverage.mjs --check` — green; 34 credential names declared.
- Runtime binding inventory for eight Workers was read from the Cloudflare API. Names only; the API
  never returns values.

## What this does not prove

- No authenticated MCP session. `initialize` returns `401 invalid_token`; the cause is unresolved and
  no token will be minted outside the supported issuance flow.
- No secret was synchronised, rotated or written. Staging and test vault environments remain
  unconfigured (0 secrets / path not found at collection time).
- No Marketplace listing is installable: every listing is level 1, and `mcp` requires level 5 plus
  the `contract-verified` predicate.

## Measurements

| Measure                                          | Value                                             |
| ------------------------------------------------ | ------------------------------------------------- |
| Registry entries                                 | 74                                                |
| Runtime secret names (8 Workers)                 | 15                                                |
| Names bound at runtime but absent from the vault | 12                                                |
| Credential names declared, baseline ratchet      | 34 of 84 remaining                                |
| Evidence levels published                        | L1: all listings, L2: 9 surface probes, L3+: none |

## Redaction

No token, key, password, tenant identifier or provider payload appears in this artifact. Vault and
Cloudflare reads were performed with read-scope credentials and only names, counts and status codes
were retained. A temporary credential file used during the probe was deleted.
