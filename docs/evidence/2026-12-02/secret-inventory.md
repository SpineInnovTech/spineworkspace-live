# Secret inventory (Infisical, names only)

Read from Infisical project `6b21acb7-79c9-48bf-82e7-bf1a4dc9c031` with the environment token: **138 secrets in
`prod`, 74 in `dev`**. No value appears in this document, in the repository or in any log; only names, lengths and the
result of a live verification call.

## Usable now

| Key | Result |
| --- | --- |
| `CLERK_JWKS_URL`, `CLERK_ISSUER`, `CLERK_FRONTEND_API` | `https://clerk.spineworkspace.com/.well-known/jwks.json` -> **HTTP 200 with key material**: the canonical Clerk instance is live and publishes signing keys |
| `CLERK_JWT_KEY`, `CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | present; the Gateway already ships matching defaults in `services/gateway/src/clerk-auth.ts` |
| `IW_ONBOARDING_SECRET` | present (matches what web/platform expect for their session state) |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_ACCOUNT_ID` | present - R2 object storage may now be provisioned even though the account API returned 403 earlier |
| `LOVABLE_*` project ids/urls, `NETIFLY_TOKEN` | present |

## Present but rejected

| Key | Verification |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | `GET /user/tokens/verify` -> **Invalid API Token** |
| `CLOUDFLARE_DEPLOY_TOKEN` | Invalid API Token |
| `CLOUDFLARE_WORKERS_TOKEN` | Invalid API Token |
| `CLOUDFLARE_AGENT_TOKEN` | Invalid API Token |
| `dev/CLOUDFLARE_API_TOKEN` | Invalid API Token; and `dev` `CLOUDFLARE_ACCOUNT_ID` differs from `prod` |
| `CLERK_SECRET_KEY` | `GET https://api.clerk.com/v1/users` -> **HTTP 403 (error 1010)** - the admin API is not usable with this key |

## What this means

1. **Live Cloudflare measurement remains blocked on credentials.** Every Cloudflare API token in the vault is rejected,
   so workers, custom domains, versions and bindings cannot be read from this host. That is a credential blocker, not a
   configuration one, and it needs a token with Account Workers:Read, Workers Routes:Read and Zone:Read.
2. **Clerk is proven live at the instance level** (JWKS 200). JWT verification needs only the public key the Gateway
   already has; user and organisation administration needs a working secret key, which this one is not.
3. **Secret rotation has happened without the vault being updated**, or the tokens were scoped to another account:
   the `dev` account id is not the `prod` account id, which is either an intentional split or a stale entry.

Nothing was rotated, written back or deleted. The scratch copy used for verification lives outside the repository.
