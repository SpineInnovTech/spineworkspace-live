# 13 — Governance, Security, Identity, and Audit

**Status:** Canonical

## Identity chain

```text
Clerk user
→ active Clerk Organisation
→ Gateway session validation
→ verified membership
→ internal account_id + tenant_id
→ permission and policy scope
```

Clerk is the only July 30 browser identity authority. Personal accounts are
disabled for launch. Descope browser sessions are legacy compatibility only and
must not be selected when Clerk is configured.

Customer Zero resolves explicitly to tenant `iw-customer-zero`. Email domain,
request-body identity, or “first organisation” fallback cannot grant ownership
or membership.

## Credential boundary

Nango is the launch credential wall for provider OAuth and refresh. Credentials
are tenant-owned, encrypted, and represented elsewhere only by opaque references.
Tokens never enter:

- browser code;
- Spine entities or events;
- Workbench projections;
- Twin or agent prompts;
- repository files or logs.

## Governance

Governance determines whether a capability or proposed consequence is permitted.
Source-system writes require:

- verified actor and tenant;
- permitted capability and operational connection;
- immutable execution plan;
- evidence and expected effects;
- policy evaluation;
- explicit approval when required;
- unexpired approval token.

No approval token means no execution.

## Tenant isolation

Every read, write, cache key, event, connection, schema, capability, memory,
projection, execution, and audit record is tenant-scoped. Cross-tenant reads or
writes are stop-ship defects.

## Audit

Audit records include:

- actor, account, tenant, and membership;
- action and affected resource;
- correlation and causation identifiers;
- policy and approval decision;
- capability and provider route;
- immutable plan hash;
- timestamps and result;
- evidence and reconciliation links;
- revocation, retry, or failure details.

Audit must not contain raw secrets or unnecessary personal data.

## Required security pack

- data-flow and trust-boundary diagrams;
- threat model and MCP risk classification;
- least-privilege scope review;
- prompt-injection and exfiltration controls;
- OAuth, webhook, and tenant-isolation tests;
- vulnerability disclosure and incident response;
- retention, export, deletion, backup, and recovery;
- privacy, terms, DPA, subprocessors, and support contacts.

