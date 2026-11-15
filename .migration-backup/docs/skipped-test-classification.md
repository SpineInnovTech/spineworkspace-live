# Skipped Test Classification Ledger

**Date:** 2026-09-10
**Commit:** c8eca647
**Total skipped:** 136

## Classification

| File                                                       | Count | Category                              | Reason                                                                                                                                                | Action                                                                        |
| ---------------------------------------------------------- | ----- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `services/pipeline/src/normalizer/schema-accessor.test.ts` | 136   | Integration test not runnable locally | Schema resolution moved from normalizer to `services/schema-ai`. The local stub accessor returns `{}` so matrix assertions cannot pass as unit tests. | Re-enable as e2e suite against schema-ai once its resolve endpoint is stable. |

## Summary

| Category                                   | Count |
| ------------------------------------------ | ----- |
| Integration test not runnable locally      | 136   |
| Deliberately deferred feature              | 0     |
| Obsolete test                              | 0     |
| Flaky test needing remediation             | 0     |
| External credential/environment dependency | 0     |

## Notes

- All 136 skipped tests are in a single file (`schema-accessor.test.ts`)
- The skip is documented in the test file with a clear reason
- The tests are a 12×11 matrix (12 departments × 11 industries) testing cross-industry schema validation
- To re-enable: deploy `services/schema-ai` and write an e2e test that calls its resolve endpoint
- This is not a blocking risk for the current release — the schema-ai service is a separate deployment concern
