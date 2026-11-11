# Local authentication and invitation acceptance

Run with Node 22 and installed workspace dependencies:

```sh
node scripts/verification/auth-entry/run.mjs /absolute/path/to/evidence
```

This launches isolated copies of Web and Platform, a loopback synthetic RSA identity issuer, and the **actual** invitation and first-workspace provisioning owner functions with an ephemeral SQLite database. It does not contact hosted identity, an integration provider, paid CI, or production. No environment files or secrets are copied. A process preload rejects non-loopback fetches and redirect escapes; the browser separately blocks non-loopback requests. Fixture signing material is generated locally and removed with the disposable source copy.

The browser exercises signup/email verification, first organization creation, invitation sign-in without automatic organization creation, exact reviewed acceptance, same Work destination, wrong-email account switching, changed review, unavailable membership readback, expired invitations, and expired product-session recovery. The receipt and screenshots are written to the selected evidence directory. Other Console owner responses intentionally remain unavailable; this harness does not claim provider intake or Work execution proof.

`test/owners.ts` reuses real Gateway and Tenants invitation handlers and the Gateway first-workspace owner. Identity-provider transport and identity/read projections are explicitly fixtures; hosted Neon must supply an explicit signed `emailVerified: true` or `email_verified: true` claim for invitation acceptance. A signed email string alone is rejected.

The final recorded local run passed eight groups with zero browser page errors. See [the detailed evidence](../../../docs/evidence/2026-11-11/auth-entry-readiness.md). New-user identity projections derive their work profile from the actual SQLite membership metadata; they do not manufacture a completed work profile. This is Platform organization/tool-onboarding entry, distinct from solution Workbench profile setup.
