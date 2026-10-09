# G-14 — Secret Rotation & Host-Key Re-mint: Preparation Package

**Status:** Prepared 2026-09-28 — **inventory and planning only.**
Nothing in this document has been executed. No rotation, revocation,
history purge, or credential invalidation has been performed. Execution
is gated on: (a) G-13 Actions restored, (b) explicit founder approval of
the destructive sections (§5, §6).

**OPS-01 reconciliation (2026-10-09):** Class A/B key *names* in §1 remain the
canonical checklist. Post-rotation smoke:
`scripts/ops/g14-post-rotation-smoke.mjs`. Evidence:
`docs/evidence/2026-10-09/ops-01-g14-rotation.md`.

**Class A verify (2026-10-09):** Dry-run `--verify --host-tenant=iw-customer-zero` found
all eight host keys already claimed. No `--apply`, no `--remint`, no Infisical write-back.
Class B dashboards and §§5–§6 history purge are still not executed.

**Register scope (source:** `docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md` G-14**):**
pending secret rotation + coordinated history-purge decision for the
burned `DEFAULT_HS256_KEY` literal + re-mint of `DESCOPE_HOST_KEY_*`
with `host_adapter` claims (G-16/G-19 consequence).

---

## 1. Secret inventory — classification

Storage authority for all secrets: Infisical `iw-providers` / `prod` /
`/` (87 entries). Configs carry `${VAR}` references only. Live consumers
resolve via `scripts/mcp-env.sh`, Wrangler secrets, or provider vaults.

### Class A — Re-mint: `DESCOPE_HOST_KEY_*` (automatable)

All 8 are Descope access keys. Current live keys predate G-16 and carry
`claims: {}` — correctly denied today (`unbound_host_credential`).
Re-mint via Descope Management API using `DESCOPE_MANAGEMENT_KEY`
(also in vault — verify it has access-key management scope first).

| Secret | Host adapter | `host_adapter` claim | Consumer path |
|---|---|---|---|
| `DESCOPE_HOST_KEY_DEVIN` | `devin` | `devin` | `.mcp.json` `descope_host_key_devin` input → gateway exchange |
| `DESCOPE_HOST_KEY_CLAUDE_CODE` | `claude-code` | `claude-code` | env injection |
| `DESCOPE_HOST_KEY_CLAUDE_DESKTOP` | `claude-desktop` | `claude-desktop` | local-mcppool `X-IW-Host` |
| `DESCOPE_HOST_KEY_CURSOR` | `cursor` | `cursor` | local-mcppool `X-IW-Host` |
| `DESCOPE_HOST_KEY_WINDSURF` | `windsurf` | `windsurf` | local-mcppool `X-IW-Host` |
| `DESCOPE_HOST_KEY_CODEX` | `codex` | `codex` | local-mcppool `X-IW-Host` |
| `DESCOPE_HOST_KEY_OPENCODE` | `opencode` | `opencode` | env injection |
| `DESCOPE_HOST_KEY_ZED` | `zed` | `zed` | env injection |

Claim contract (G-16 seam): `customClaims.host_adapter` → gateway
`VerifiedPrincipal.hostAdapter` → `x-host-adapter` →
`actor.host_adapter === input.adapter_id === package.adapter_target`.

Not Descope-bound (out of scope for re-mint): `jules` (`JULES_API_KEY`),
`gh-cli` (inherits `gh auth`), `agents-shared`/`workspace` (file-scope).

**Live audit (2026-09-28, `mgmt/accesskey/search` — read-only, non-destructive):**

- `DESCOPE_MANAGEMENT_KEY` scope **proven**: search works, and its tooling
  identity created 18 of the listed keys → mint scope confirmed historically.
- **Every active `iw-host-*` key has `customClaims: {}` — none carry
  `host_adapter`.** The current live credentials cannot satisfy the claim
  contract above; re-mint is a correctness fix, not just hygiene.
- Prior proof keys show the mechanism works: `iw-host-devin-g16`,
  `iw-host-devin-g19-proof`, `iw-host-devin-g19-proof2` all carry
  `{'host_adapter': 'devin'}` (all inactive).
- Drift to clean during execution: 15 active keys total vs the canonical 8 —
  duplicates (`iw-host-devin` ×2, `iw-host-claude-v2` ×2,
  `consent-proof-temp` ×2), an extra active `iw-host-devin-proof`, and an
  active Tenant-Admin `Key`/`auth` pair. Older claim schema exists on
  `iw-host-claude*` (`host_id`/`host_type`/`credential_custody`) — superseded
  by `host_adapter`; do not reuse that shape.

### Class B — Known-exposed, rotate first (mixed)

| Secret | Exposure evidence | Rotation path |
|---|---|---|
| `OMNIROUTE_API_KEY` | Was literal in `.mcp.json` (now `${}` ref — config fixed, value still burned) | provider dashboard — **manual** |
| `DATABASE_URL` (Neon `neondb_owner` pw) | Transcript exposure | Neon console → Infisical write-back — **semi-auto** (was blocked on `infisical login`; CLI now works — verify write scope) |
| `NEON_CZ_TEST_DATABASE_URL` | same exposure class | same |
| Neon API key | Transcript exposure | Neon console — **manual** (not in vault inventory; confirm where consumed) |
| `ZAI_API_KEY`, `ZAI_CODING_API_KEY`, `Z_AI_API_KEY` | zai hex secret exposure | provider dashboard — **manual** |
| `KIRO_METRICS_EXPORTER_AWS_*` (×2) | kirocrew literals in dev-spine-vault | AWS IAM console → vault — **manual** |
| `PERPLEXITY_API_KEY` | register-listed pending | provider dashboard — **manual** |
| `SUPERHUMAN_DOCS_API_KEY` | register-listed pending | provider dashboard — **manual** |

### Class C — Already rotated (verify only)

- `OAUTH_HS256_SECRET` — rotated in `81320e4f1`; committed literal is dead.
  Residual is history purge only (§5).

### Class D — Review-before-touch (conditional)

Provider OAuth client secrets (`HUBSPOT_*`, `SALESFORCE_*`, `SLACK_*`,
`GOOGLE_*`, `GITHUB_*`, etc.): rotate **only** if exposure evidence exists —
rotation invalidates live OAuth grants and customer connections. Default:
leave, log as reviewed.

Infra tokens (`CLOUDFLARE_*`, `VERCEL_*`, `INFISICAL_TOKEN`,
`MCP_*`, `GATEWAY_*`, `*_WEBHOOK_SECRET`): no burn evidence on file —
rotate only on the purge review's findings or exposure report.

### Gaps in the vault inventory worth noting

- `.mcp.json` references `DEVIN_API_KEY`; vault carries
  `DEVIN_SERVICE_USER_KEY` — confirm these are the same credential or
  reconcile the name.
- Neon API key not in vault — identify consumer, vault it, then rotate.

---

## 2. Re-mint order (Class A)

Single proof key first, then remaining hosts in batches. Old keys stay
**active** until the new key is verified live — cutover is
mint → verify → deactivate-old (deactivation is reversible; deletion is
the last step, separately approved).

```text
0. devin          proof mint → full self-report allow/deny/replay matrix
                  → deactivate old devin key
1. claude-code    env-injected hosts (operator machines)
   opencode
   zed
2. cursor         local-mcppool-mediated hosts — requires mcppool
   windsurf       config update + host restart on each machine
   codex
   claude-desktop
```

## 3. Cutover + verification per host

```text
mint(access key, customClaims.host_adapter=<id>)
 → write to Infisical iw-providers/prod/<NAME>
 → update consumer (.mcp.json input / mcppool / env)
 → VERIFY: POST /api/v1/integrations/host-estate self-report
     - new key, correct claim → 200 + report_id
     - new key, envelope absent → 400 envelope_required
     - claim ≠ requested adapter  → 403 host_identity_mismatch
 → VERIFY: GET /api/v1/integrations/host-estate shows adapter=reported
 → then: deactivate OLD key; keep deactivated ≥7 days before delete
```

Rollback path per key: reactivate the deactivated old key (Descope
access-key activate) — no consumer change needed until deletion.

Drift-set rule (locked): **never bulk-delete the 15 active keys.** Each
non-canonical key (duplicates, `*-proof*`, `consent-proof-temp`,
Tenant-Admin `Key`/`auth`, old `host_id`/`host_type` claim shape) is first
classified against an observed consumer; deactivated only after its
consumer is cut over or confirmed dead; deleted only after the ≥7-day
deactivation window. A deactivated-but-observed key is evidence, not
clutter — it names a consumer we missed.

## 4. Manual vs automatable

| Automatable now | Requires human/provider dashboard |
|---|---|
| Descope host-key mint + Infisical write-back + verify (Descope Management API + infisical CLI both live) | OmniRoute, ZAI ×3, Perplexity, SuperhumanDocs, Neon console creds, AWS/Kiro keys |
| Neon `DATABASE_URL` write-back to vault once console rotation done | Class D OAuth client secrets (rotation decision) |
| Pre-rewrite backup bundle + post-purge verification | Git history force-push itself — coordinated event |

---

## 5. History-purge decision package (approval-gated)

**Object:** the `DEFAULT_HS256_KEY` literal value. The *name* stays in
history harmlessly — only the literal value is burned.

**Affected paths (verified via `git log -S`):**
- `services/gateway/src/lib/jwt.ts` — literal assignment, removed in
  `81320e4f1` (G-17). All commits touching it before that point.
- `.mimosa/hook-state/*/baseline/*.source` — agent-session baseline
  blobs containing verbatim copies (≥5 sessions).
- `docs/canonical/17-…md` references the *name* only — no purge needed.

**Rollback artifact (created 2026-09-28, verified):**

```text
path:     ~/Github/.iw-backups/iw-live-pre-g14-20260928.bundle
size:     246 MB — complete history, 161 refs (all branches + tags)
sha256:   705ee85552aaf36b8eb50bb83e15884574fcc105fd98e53b925a86e99444954d
scope:    repo state through main @ 45b629fa2 (pre-#254/#255/#256 merges —
          a fresh bundle must be re-created immediately before purge)
verify:   git bundle verify <path>
restore:  git clone <path> iw-restored && cd iw-restored
```

The older `/tmp/iw-live-pre-rewrite.bundle` referenced in the gap register
no longer exists (`/tmp` is volatile) — the bundle above is the current
durable artifact. Because refs advance, this precondition repeats: **a
fresh bundle + checksum must be minted at the start of the purge step
itself**, not relied on from prep time.

**Force-push impact:**
- Rewrites every SHA from the literal's introduction forward → all open
  branches/PRs (#254, #255, #256, and any in-flight) must rebase; open
  PR diffs stay but their base SHAs orphan.
- Every local clone and CI cache must re-clone.
- GitHub retains pre-rewrite commits reachable via API until GC —
  exposure technically persists ~weeks. Acceptable **only because** the
  value is already rotated/dead. This is why rotation precedes purge.
- Alternative to weigh at approval: targeted `git filter-repo` on the
  two path patterns vs full-history rewrite.

**Approval point:** explicit founder approval required immediately
before execution — this section changes nothing until then.

---

## 6. Execution order (post-G-13, post-approval)

```text
1. Fresh mirror bundle → durable storage (precondition artifact at
   `~/Github/.iw-backups/` — re-mint at purge time, sha256 recorded)
2. Class B manual rotations (owner dashboards) + Neon write-back
3. Class A re-mint: devin proof → verify → deactivate → hosts in order
4. Confirm zero deny spikes on gateway logs post-cutover
5. Approval gate → history purge → force-push → re-clone notice
6. Register: G-14 → closed; Canon 31 conformance continues to live proof
```
