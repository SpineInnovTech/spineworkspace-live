# Evidence — redaction-first

This directory holds the artifacts that back changelog and traceability
claims: test outputs, screenshots, trace IDs, migration evidence, security
scans, release-gate results.

Layout: `docs/evidence/YYYY-MM-DD/<artifact>` — one dated folder per proof set.

## Redaction rules — non-negotiable

Never commit:

- Tokens, passwords, API keys, OAuth secrets, database URLs, private IDs
- Customer account names, customer identifiers, unredacted screenshots
- Raw internal infrastructure configuration
- Full stack traces containing request headers or credentials
- Exact unpatched-vulnerability exploit paths in public notes
- Large generated tool caches or disposable terminal dumps

Use controlled wording instead — e.g. "removed a fallback credential path;
internal security scan recorded in restricted release evidence." Detailed
security remediation evidence stays out of this tree entirely.
