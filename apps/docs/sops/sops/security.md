<!-- DOCUMENT CLASS: SOPS | SOURCE: 26_SECURITY_PRIVACY_COMPLIANCE.md -->

# Security, Privacy & Compliance Model

## Security principles

1. Tenant isolation.
2. Least privilege.
3. Explicit authority.
4. No direct AI access to canonical Spine.
5. No frontend provider SDK leakage.
6. All consequential execution is auditable.
7. Evidence and provenance are preserved.
8. Credentials are referenced, not exposed to model context by default.

## Data boundaries

```text
Canonical Spine
Operational Sandbox
Agent Working Memory
Provider Credentials
Logs / Audit
```

Each has separate access policy.

## Privacy

Apply data minimization by:

- purpose;
- tenant;
- role;
- work;
- sensitivity;
- retention.

## Connector security

Support:

- OAuth;
- scoped API credentials;
- signed webhooks;
- timestamp validation;
- replay protection;
- idempotency.

## AI privacy

AI receives only the context required for its assigned work.

## Audit

Log:

- principal;
- Work;
- capability;
- context reference;
- policy;
- approval;
- execution;
- source result;
- reconciliation;
- memory promotion.

## Security claims

Marketing must not claim certifications/compliance unless formally established.
