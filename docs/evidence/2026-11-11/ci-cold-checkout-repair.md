# CI cold-checkout and conformance repair

CircleCI pipeline542/job627 ran exact candidate `abe512f934e53966b20f14d954c0d51ac7f1fc6e`. Its nonblocking typecheck stage contained a real failure: Conformance imported Pipeline source that depended on unbuilt contracts declarations. The stage wrapper returned success, but the inner result was only72 of84 tasks. Lint was genuinely19 of19 with warnings and no errors. Hosted acceptance is not inferred from the wrapper.

Conformance now declares its five directly imported service owners as development dependencies. This repairs the Turbo build graph rather than weakening TypeScript or relying on warmed output. The package and corresponding lock importer add20 lines; no external version changes or publishing task is introduced.

The existing Conformance suite additionally caught an Intelligence Console import of the concrete model-gateway package. It now uses the existing cloudflare-adapters export, matching the retained model-execution path. The route-resolution function and behavior are unchanged; the runtime adapter remains behind its designated boundary.

## Verification

- Reproduced the exact five missing-contract errors from an isolated source copy with zero package dist directories.
- Corrected isolation:10 actual tasks passed, zero cached;557 TypeScript inputs with zero original project-source escapes. Installed third-party dependencies were reused; this is not a new third-party installation.
- Conformance:91 passed,15 existing skips, in both isolation and the original tree. Skips are6 live owner probes and9 absent sibling-repository checks.
- Intelligence Console:24 tests; Intelligence typecheck and scoped lint passed. Configured workspace lint:19 tasks passed.
- Offline frozen lockfile-only validation passed without changing the lock.

[Structured proof](ci-cold-checkout-repair.json). The repaired commit must receive fresh hosted CI before source promotion. GitHub's separate Gate dispatch42975362591 was rejected before execution for account billing/spending restrictions; that is not a code failure or a passing check.
