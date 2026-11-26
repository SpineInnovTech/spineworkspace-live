# Cursor handoff — 2026-10-08T0740Z

## Declaration

I have read the SpineInnovLabs constitutional documents.

## State

Public product hosts are `*.spineworkspace.com`. `integratewise.ai` is not a live gateway/MCP host. Customer Zero is still one tenant, not a default. Slices 6–7 not started. No commit. No prod deploy. T1–T3 remain NO-GO until live proofs.

## This session

- Locked compiler: owned hosts must be under `domain.root` (`spineworkspace.com`); `spineworkspace.com` fails compile.
- Environment YAML hosts are templates (`gateway.${env.deploy}.${domain.root}`), not a second TLD.
- Removed `hostTenant: iw-customer-zero` from TEST YAML. Bootstrap/sync require `--host-tenant`.
- Rewrote Downloads `test.yaml` / `prod.yaml` overlays to the same templates (outside Git).
- Proof: config package 18/18 on host/overlay tests.

## Do not

- Copy skinny Downloads `config.yaml` over in-repo fabric.
- Treat `integratewise-*` **worker names** as public hosts (separate CF rename).
- Fall back sign-in to Customer Zero.
- Start sidebar (Slice 6) or `default_current` (Slice 7).

## Next

1. Operator: populate Infisical **test** or confirm live vault remains prod.
2. Re-run T1 OTP dry-run against `https://gateway.test.spineworkspace.com` only.
3. T2 Neon floral `cz-test` seed for `tenant-demo-uat-acme` (not CZ).
