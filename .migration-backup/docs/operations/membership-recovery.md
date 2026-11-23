# One-time membership recovery

For a tenant whose only owners hold credentials that can no longer sign in (for example
Descope-era principals), no one can send an ordinary invitation. Recovery lets the holder of an
offline key approve one exact operation. It is off unless `MEMBERSHIP_RECOVERY_PUBLIC_KEY` is set
on the Tenants Worker, and it should be switched off again right after use.

## What it can and cannot do

- Creates **invited** memberships only, for the approved tenants, principal, verified email and
  roles. Activation is the ordinary verified-email accept on `/invitations/accept`.
- Never changes or deletes an existing membership, including the legacy owners'.
- Needs two independent proofs: the Ed25519 signature (offline key) and the recovering person's
  own verified One Auth credential (principal id and email must match the approval). Gateway
  assertions and headers cannot stand in for either.
- One operation id is used once: a replay of the same signed approval returns the recorded
  result; any other approval with that id is refused (`recovery_operation_conflict`).
- Each invited membership and its `membership.recovery_invited` audit are written in one batch and
  read back. The audit actor is `recovery-key:<fingerprint>`; the evidence holds the approval
  hash, the approver, the legacy-owner evidence and a hash of the invitation token (never the
  token).
- The approval is valid for at most 24 hours and must list, for every tenant, a current active
  owner with the reason that owner cannot sign in; the service checks that owner row exists.

Code: `services/tenants/src/membership-recovery.ts` (route `POST /v1/recovery/memberships`),
`services/gateway/src/membership-recovery-entry.ts` (`POST /api/v1/recovery/memberships`),
`apps/web/app/invitations/recovery` and `apps/web/app/api/auth/invitation/recovery`,
`scripts/recovery/membership-recovery.mjs` (offline tool).

## Steps

On your own machine, from a checkout of this repository (Node 22):

1. `node scripts/recovery/membership-recovery.mjs keygen ~/spine-recovery.pem`
   Keep the private key file to yourself. The command prints
   `MEMBERSHIP_RECOVERY_PUBLIC_KEY=<value>` and the key fingerprint.
2. Set that value as a secret on the production Tenants Worker (Cloudflare dashboard → Workers →
   the Tenants Worker → Settings → Variables and secrets, type Secret), or with
   `wrangler secret put MEMBERSHIP_RECOVERY_PUBLIC_KEY -c services/tenants/wrangler.toml --env production`.
3. `node scripts/recovery/membership-recovery.mjs template > approval.json`, then fill in:
   the recovering principal id and lowercase verified email, one grant per tenant
   (`owner`, `admin` or `member`), one legacy owner per tenant with the reason, `approvedBy`.
   Keep `issuedAt`/`expiresAt` within 24 hours.
4. `node scripts/recovery/membership-recovery.mjs sign ~/spine-recovery.pem approval.json`
   prints one line: `<approval>.<signature>`.
5. Sign in at `https://app.spineworkspace.com` as the recovering person, open
   `/invitations/recovery`, paste the line and submit.
6. Open each "Review and accept" link and accept with the verified email.
7. Check `GET /v1/memberships` (the tenant chooser) lists the new organizations.
8. Switch recovery off: delete the `MEMBERSHIP_RECOVERY_PUBLIC_KEY` secret and the private key
   file. The audit rows remain as evidence.
