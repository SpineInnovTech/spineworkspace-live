# Releases — product statements with proof

A release note is a customer-facing or operator-facing statement, distinct
from the incremental `docs/CHANGELOG.md` entries. A release is not declared
by commit count or passing builds — it is declared when the trace map shows
the required user journey proven end to end with test, UI, security, and
live-runtime evidence.

## Format

```markdown
# <Release name> — <scope>

## What is included
- <capability>

## What was proven
- <evidence-backed claim>

## What is intentionally excluded
- <scope boundary>

## Go / no-go evidence
- Deployment trace:
- Test run:
- Screenshot baseline:
- Vision review:
- Human walkthrough:
- Rollback plan:
```

Redaction rules in `docs/evidence/README.md` apply to every linked artifact.
