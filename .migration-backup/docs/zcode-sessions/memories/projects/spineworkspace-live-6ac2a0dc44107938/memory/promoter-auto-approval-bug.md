---
name: promoter-auto-approval-bug
description: memory-promoter.ts writes governance_state='approved' without
  approver identity — violates canonical law
metadata:
  node_type: memory
  type: project
  originSessionId: sess_9e25de8d-3eb6-4d0e-96c0-6429f0989869
---

## P0: Promoter Auto-Approval Violates Authority Law

**File:** `services/pipeline/src/memory-promoter.ts:195-198`

```typescript
const needsApproval =
  !schema.governanceDefaults.autoPromote ||
  schema.governanceDefaults.requiresApproval.includes(category);
const governanceState: "approved" | "staging" = needsApproval ? "staging" : "approved";
```

When tenant's `governanceDefaults.autoPromote = true` and category isn't in `requiresApproval`, memory lands in `governance_state = 'approved'` **with no approver identity**.

**Violates three canonical statements:**

1. v3.2 §8.2c-i: _"Automation may reach staging. It may never reach approved."_ + _"no promotion path may write governance_state = 'approved' without an approver identity"_ (explicitly says should be a test, not a comment)
2. Doc 03 §6: _"There is deliberately no AUTO_APPROVE outcome for organizational memory."_
3. Authority Law: confidence never grants authority

**Inconsistency inside same service:** `promotion/execution-outcome.ts:104` correctly records `approved_by`. The signal-scoring path bypasses it. Header comment still documents violation as intended behavior: _"Others land approved."_

**Fix required:** Force all promotions through staging until authenticated approver acts, matching `execution-outcome.ts` pattern. Remove header comment documenting violation as intended.
