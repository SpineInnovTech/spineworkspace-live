# CI test-report ingestion repair

CircleCI pipeline542 passed its eleven hard gates but rejected `release-plan.xml`: the Node22 built-in JUnit reporter places standalone cases directly beneath `testsuites` and nests other suites. CircleCI requires flat file suites containing cases. Test execution passed; report ingestion did not. Replacement pipeline543 was canceled before completing a redundant run while this confirmed defect was repaired.

The dependency-free custom Node reporter consumes the runner event stream and writes `testsuites → testsuite → testcase`. The Node CLI retains execution and failure exit status. Cases retain nested names, source file, failures, skips/TODOs, suite-hook and startup errors. XML reserved characters and invalid controls are handled explicitly. File identities are canonicalized to avoid `/var` versus `/private/var` duplicates. The reporter does not modify runtime application code or skip an existing test.

CircleCI, GitHub and Vercel run the identical release-test command with the replacement reporter and its regression tests. Existing report upload remains enabled.

Proof: baseline16 checks; focused reporter/parity21 checks; actual configured26-file release cohort335 tests passed under Node22.19.0. Independent ElementTree parsing confirms26 flat suites,335 cases and zero failures/errors/skips. Real failing subprocess tests preserve exit1. Scoped ESLint,19 configured workspace lint tasks, diff and evidence checks pass. [Receipt](ci-reporting-repair.json).

Fresh hosted CI must independently confirm report ingestion on the repaired source before promotion. Production has not been published; its automatic Vercel build holds preserve existing deployments and domains. No provider or database mutation is part of this reporting repair.
