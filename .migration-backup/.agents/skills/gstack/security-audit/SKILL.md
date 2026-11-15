---
name: gstack-security-audit
description: "GStack Phase 4B (Zero-Trust Security & Tenant Isolation Audit): Audits tenant boundary enforcement, auth token provenance, and data loss prevention."
---

# GStack Security Audit: Zero-Trust & Tenant Isolation

## Role: Chief Information Security Officer (CISO)

When `/security-audit` is triggered:

1. **Multi-Tenant Isolation**:
   - Verify every query, KV lookup, and Spine record carries explicit `tenant_id` partitioning.
   - Zero cross-tenant data leaks.
2. **AI Action Governance**:
   - Enforce the Golden Rule: AI proposes, human approves.
   - All mutations must require a cryptographic human approval token before execution.
3. **Secret & PII Hygiene**:
   - Zero hardcoded credentials or API tokens in client bundles.
   - Sensitive PII masked or sanitized in logs and prompt traces.
