# Web theme bootstrap release repair

Production pipeline 381 validated main commit e133176ffc2ec2e60c308fa99e42048a14abd4c2, including Marketing-before-Web builds. Publishing job 412 activated Web, then its browser smoke reported an exception and rolled back all four activated Workers. Marketing was uploaded but never activated; no solution-host cutover occurred and no success tag was written. The previous frontend versions and all original host assignments were independently verified after rollback.

The Web sign-in HTML reproduces `ReferenceError: __name is not defined` inside the next-themes inline bootstrap. Wrangler defaults to preserving function names; its esbuild transform injects the helper into the function that next-themes serializes for a separate browser scope. Bundling the installed dependency with name preservation reproduces the error. Disabling preservation makes the same serialized script execute and apply the requested system theme.

Set Web's `keep_names` to false, retain all runtime bindings and host ownership declarations, and include this executable regression in the source and production gates. Browser smoke failures now report the actual exception messages. The corrected candidate still requires its final CI gate, lane promotion and protected publication; this evidence does not assert deployment completion or authenticated journey acceptance.

Verification: `node --test scripts/circleci/frontend-theme.test.mjs scripts/circleci/frontend-entry.test.mjs scripts/circleci/frontend-smoke-contract.test.mjs scripts/circleci/opennext-preview-props.test.mjs`.

Rollback: retain the production job's frontend route snapshot and all five previous Worker versions. The controlled executor still rolls back on any failed live verification and creates a release tag only after success.

Trace: SPINE-UI → SPINE-VERIFY → SPINE-OPS.
