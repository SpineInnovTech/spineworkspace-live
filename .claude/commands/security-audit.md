---
description: "GStack Stage 4B (Review) — zero-trust tenant isolation and SAIF compliance audit."
argument-hint: "[surface to audit]"
---

Run GStack Stage 4B (Security Audit) on: $ARGUMENTS

Load the `gstack-security-audit` skill and follow it.

Governance is a hard gate: no approval token means no external mutation. Confirm `tenant_id` scoping
on every read and write path, that provider credentials never reach a client bundle, and that
approval tokens are single-use and bound to the plan hash they authorise.
