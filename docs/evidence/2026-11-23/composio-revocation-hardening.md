# Composio revocation hardening (SpineInnovTech/spineworkspace-live#840, #841)

Development evidence only. No deployment, database change, secret or release approval.

## What changed

| Stage | Before | After |
| --- | --- | --- |
| Spine execution | Disabled only after Composio confirmed deletion; a concurrent Connect could move the intent version first, so a confirmed deletion ended in `connection_intent_changed` with the intent still enabled (CodeRabbit Verify on #840). | One D1 batch inserts a `pending` revocation claim, sets `enabled = 0` and moves the version **before** any broker call. Connect, re-authorization, disable and a second revocation are refused while it holds. Failure, timeout or an unconfirmed readback leave the intent disabled; re-authorization stays blocked until a retry confirms removal. |
| Proxy dispatch | `composio-sync` cached the resolved account for 60 s after one `enabled = 1` check. | Spine's authorization (`enabled = 1`, version, configuration, owner) is read from D1 before every proxy dispatch; only the Composio lookup is cached, and only for that exact version. |
| Provider revocation | `DELETE ?revoke_on_delete=true` only; a background job id was reported as "requested". | Native `POST /api/v3.1/connected_accounts/{id}/revoke` first for every account that may hold credentials; the 200 answer counts only when it names that account, `REVOKED` and at least one token. 400, 409, 500 and malformed answers are recorded as unsupported, not revokable, failed and incomplete. Deletion with `revoke_on_delete=true` remains the fallback; its job id is counted, never treated as completion. |
| Late Connect Links | Not covered. | INITIATED accounts (open links) are deleted; later rounds catch accounts that appear mid-run; a link being issued when revocation begins is refused by the post-issue check and never handed out. |
| Evidence | Response only, job ids to the Gateway. | `managed_connection_revocations` (migration 044, hash-pinned in the owner-schema manifest) stores state and a count-only report. |

Composio's native revoke is documented as best-effort; its answer is Composio-reported evidence, not independent provider verification.

## Review follow-up (Codex on 437e35f5)

- **Retry after an unfinished removal.** The Gateway's Composio account list now carries each disabled app's removal state (`pending`, `incomplete`, `revoked`). The Platform Console reads the list again after a failed removal and offers "Retry removal" for an unfinished one, so a transient broker failure no longer leaves the person unable to finish removal or reconnect.
- **Provider outcome across retries.** Each Connector run reports, per outcome, the accounts it deleted (`deletedByOutcome`). Those accounts never reappear at Composio. When a retry begins, the Gateway folds the previous attempt into `prior` (attempts, attempts whose work is unknown, deleted outcomes). The answer's `lifecycle` counts the whole removal. If an earlier attempt deleted an account without a revocation report (or did unknown work), the removal can no longer be shown as "Composio reports the provider access revoked", even when the retry alone would be.

## Review follow-up (Codex on 5733784d): every page, or no claim of removal

Account listing during revocation requested `limit=100` without a cursor. Every round, and the readback, saw only the first page, and the readback ignores FAILED accounts. 100 undeletable FAILED accounts therefore hid an ACTIVE account on page 2, and the run reported `not_connected` while the live grant remained.

- `listEveryAccount()` follows Composio's `cursor`/`next_cursor` up to 20 pages of 100. A failed, malformed or timed-out page, or a cursor that is malformed (whitespace, control characters, oversized, non-string) or repeated, makes the traversal incomplete, as does running past the bound. The cursor alphabet is not guessed, so a real opaque cursor is never rejected.
- Each round lists every page before revoking or deleting anything, because deleting while paging would shift the pages under the cursor. Accounts from a partial listing are still revoked and deleted, which only reduces exposure.
- A fresh, fully paginated readback decides the result. An incomplete readback gives `unconfirmed` with `remaining: null`, never `not_connected`. The Gateway then records `incomplete`, keeps Spine closed and blocks reconnecting until a retry confirms.
- Tests (Connector):
  - an ACTIVE account beyond the first 100 behind 100 undeletable FAILED accounts (the reviewer's case);
  - the same account surviving deletion;
  - every page listed before the first deletion;
  - repeated, malformed, oversized and non-string cursors, a malformed page, a timed-out page, and more pages than the bound;
  - the traversal bound itself;
  - an incomplete readback after a complete cleanup;
  - a later complete readback confirming removal.
- Test (Gateway): an incomplete listing keeps Spine closed, blocks Connect, and a retry finishes.

## Proof (run 2026-11-23 on this branch)

| Check | Result |
| --- | --- |
| `services/connector` tsc | clean |
| `services/connector` vitest | 141 passed (baseline 110) |
| `services/gateway` tsc | clean |
| `services/gateway` vitest | 1753 passed, 5 skipped, 11 todo (baseline 1741) |
| `apps/platform` tsc | clean (after building `@spineworkspace/sdk`, which the checkout lacked) |
| `apps/platform` vitest | 137 files, 930 passed |
| `scripts/release/production-owner-schema.test.mjs` | 17 pass |
| `scripts/release/production-managed-connections-schema.test.mjs` | 24 pass |
| `scripts/release/circleci-release-plan.test.mjs` | 78 pass |
| architecture (strict), deployment policy/ownership, governed wiring, governed URL literals, Workers redirect mode, evidence, no production mock arrays | pass |

Controlled concurrency tests (Gateway, `managed-provider-composio.test.ts`): revoke vs Connect, disable, second revoke, a Connect Link being issued, broker timeout then reconciliation, broker failure, malformed and inconsistent reports, partial completion then retry, idempotent retry, stale version, other person, Nango plane.

Connector tests (`composio-managed.test.ts`, `composio-sync.test.ts`): native revoke order, supported, unsupported (400), not revokable (409), failed (500), already REVOKED, empty `revoked_tokens`, wrong account id, wrong status, malformed body, deletion failure, already deleted (404), surviving account, unreadable readback, late account mid-run, open Connect Link, idempotent rerun, unsafe account id; no proxy dispatch after revocation begins, re-resolution after a version change.

## #841: connection-revocation-evidence v1 (run 2026-11-23 on `claude/optimistic-gauss-mkqi7e`, #840 merged in)

The stored record is mapped to the versioned contract and served as `evidence` on the revoke answer and as `revocation` on the registry row for the version it describes. Counts cover the whole removal: accounts earlier attempts deleted (carried forward by #840) plus what the latest attempt saw. The provider stage maps as follows:

- `broker_reported`: native REVOKED for every credentialed account of the whole removal, with every attempt accounted for. This is Composio's report.
- `partial`: some accounts reported.
- `unsupported`: every account unsupported, with every attempt accounted for.
- `requested`: only fallback jobs.
- `unconfirmed`: anything else.

`verified` is never produced, because no independent provider readback exists. An unreadable stored record yields no evidence and never breaks the registry.

| Check | Result |
| --- | --- |
| `packages/contracts` tsc | clean |
| `packages/contracts` vitest | 18 files, 148 passed (19 invariant tests) |
| `services/gateway` tsc | clean |
| `services/gateway` vitest | 1764 passed, 5 skipped, 11 todo (registry evidence incl. whole-removal and unreadable-record cases, revoke answer evidence) |
| `services/connector` tsc / vitest | clean / 128 passed |
| `apps/platform` tsc / vitest | clean / 930 passed |
| release scripts (owner schema, managed connections schema, release plan) | 119 pass |
| architecture (strict), evidence, governed wiring, deployment policy, Workers redirect mode | pass |

## Unproven

- Live Composio behaviour: production runs the 2026-11-10 Connector without Composio routes and has no `COMPOSIO_API_KEY`.
- Migration 044 is not applied anywhere; code that writes or reads it fails closed until the reviewed schema publication runs.
- A token handed to the loader in token mode before revocation began lives for one sync page in memory; provider-side revocation is what ends it.
