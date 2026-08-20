---
description: "GStack Stage 7 (Reflect) — post-mortem and promotion of lessons into the operating rules."
argument-hint: "[what shipped]"
---

Run GStack Stage 7 (Reflect) on: $ARGUMENTS

Load the `gstack-reflect` skill and follow it.

For each defect that reached `main`, name the gate that should have caught it and why it did not.
Every correction that could silently regress needs a guard landing with it. Keep release evidence in
`docs/operations/GO_LIVE_AND_GTM_PLAN.md` current.
