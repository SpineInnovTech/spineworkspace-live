# Remove Vercel & Netlify bindings — spineworkspace-live

**Trace:** SPINE-OPS · **Date:** 2026-10-22 · **Branch:** `chore/remove-vercel-netlify-bindings` (from `origin/dev`)
**Task:** Remove the bindings between `SpineInnovTech/spineworkspace-live` and Vercel/Netlify. User (22 Oct 20:15): *"remove the bindings of both vercel and netlify."* Their PR checks fail for outside-account reasons on every PR.

**PR:** https://github.com/SpineInnovTech/spineworkspace-live/pull/662

**Redaction note:** no webhook secrets, tokens, or installation tokens appear in this file (per `AGENTS.md`).

---

## Outcome in one line

The repo side is already clean — there is **no git-tracked Vercel/Netlify deploy binding to remove**, and the root `vercel.json` must **stay** because it is the anti-binding safety rail. The only live binding is the **org-wide Netlify GitHub App**, which only an **org owner** can detach via the UI. That one step is handed back below.

---

## Inventory (read-only, 2026-10-22 ~20:16–20:20 IST)

### 1. Failing PR checks

`gh pr checks` on #656, #657, #661 — identical on all three:

| Check | State | Posted by |
|---|---|---|
| Header rules - integratewiseai | **fail** | Netlify (app.netlify.com/projects/integratewiseai) |
| Pages changed - integratewiseai | **fail** | Netlify |
| Redirect rules - integratewiseai | **fail** | Netlify |
| CodeRabbit | pass (skipped) | CodeRabbit (advisory) |
| ci/circleci: gate | pass | CircleCI |

No Vercel check appeared. The three failing checks all come from the **Netlify** project `integratewiseai`.

### 2. Repo webhooks

`gh api repos/SpineInnovTech/spineworkspace-live/hooks` — **one** hook only:

| id | host | active |
|---|---|---|
| 644511338 | `api.builder.io` (Builder.io) | true |

No webhook points to `vercel.com` or `netlify.com`. **Nothing to delete.**

### 3. GitHub App installations (org `SpineInnovTech`)

`gh api orgs/SpineInnovTech/installations`:

| App | installation id | repository_selection |
|---|---|---|
| **netlify** | **124285122** | **all** |
| (vercel) | — | **not installed** |

The Netlify app is installed on **all** repositories. The repo-scoped removal API (`DELETE /user/installations/{id}/repositories/{repo_id}`) applies only to `selected` installations; an `all` installation can only be narrowed in the **org UI**. No Vercel app exists, so there is nothing to remove for Vercel.

### 4. Rulesets & branch protection

- Ruleset **25303833** "Protect permanent release lanes (dev, staging, main)" — rules are `deletion`, `non_fast_forward`, `pull_request` only. **No `required_status_checks` rule.** (Snapshot saved: `docs/evidence/2026-10-22/ruleset-25303833-before.json`.)
- `branches/{dev,staging,main}/protection/required_status_checks` → 404 ("not enabled" / "not protected").

**No required status check names Vercel or Netlify anywhere.** Nothing to remove.

### 5. Deployment environments

`gh api .../environments` — no environment named for Vercel or Netlify (names are `aws-dev`, `copilot`, and many `Preview – …` GitHub-native environments). **Nothing to delete.**

### 6. Repo files & references

`git ls-files | grep -iE 'vercel|netlify'` (excluding `docs/codex-sessions/**` archives):

- **Root `vercel.json`** — `{ "git": { "deploymentEnabled": false } }`. **KEPT** (see below).
- `.agents/skills/vercel-*`, `.devin/skills/vercel-*` — AI coding-skill docs (React/perf patterns). **Not hosting bindings.** Left untouched.
- `docs/operations/DECOMMISSION_VERCEL_NETLIFY.md`, `docs/**` and `apps/docs/_archive/**` — documentation/archives. Left untouched (the decommission doc got one dated status line added).
- **No** `netlify.toml`, **no** `.vercelignore`, **no** `netlify/` functions dir.

Workflow deploy steps — `grep -rniE 'netlify deploy|vercel (deploy|promote)|amondnet/vercel-action|netlify/actions' .github/workflows/` → **none**.

Scripts that read `vercel.json`: `scripts/check-external-hosting-bindings.mjs` (+ its test) — the policy guard (see below).

---

## Why `vercel.json` stays (not deleted)

`scripts/check-external-hosting-bindings.mjs` **requires** root `vercel.json` to exist with `git.deploymentEnabled: false`; a missing file is a policy **violation** ("Missing vercel.json with git.deploymentEnabled: false"). `docs/operations/DECOMMISSION_VERCEL_NETLIFY.md` states the same: the file is a *"safety rail if a link is recreated by mistake."*

So `vercel.json` is **not** a binding — it is the thing that **prevents** a binding from auto-deploying. Deleting it would (a) fail the repo's own policy check and (b) re-open the exact auto-deploy risk this task is closing. It is kept by design.

**Policy check after changes:** `node scripts/check-external-hosting-bindings.mjs` → *"External hosting binding policy passed."* (exit 0). `git diff --check` → clean.

---

## What this PR changes (docs-only)

- `docs/evidence/2026-10-22/remove-vercel-netlify-bindings.md` — this file.
- `docs/evidence/2026-10-22/ruleset-25303833-before.json` — ruleset snapshot (for rollback reference; no edit was made to the ruleset).
- `docs/CHANGELOG.md` — one `[SPINE-OPS]` entry.
- `docs/operations/DECOMMISSION_VERCEL_NETLIFY.md` — one dated status line noting the pending org-owner step.

No code, no config, no ruleset, no environment, no webhook, no app change is made by this PR — because none was needed or safely possible from this session's token.

## Post-PR verification (2026-10-22)

`gh pr checks 662` after the push: the three `integratewiseai` Netlify checks
(`Header rules`, `Pages changed`, `Redirect rules`) **still fire** on #662 — as
expected, because the org-wide Netlify GitHub App is still installed. This
confirms the diagnosis: no repo-side change can stop these checks; only the
org-owner UI step above removes them. `ci/circleci: gate` runs as normal.
Re-verified after the push: webhook unchanged (`api.builder.io` only), Netlify
installation `124285122` unchanged, ruleset 25303833 rules unchanged
(`deletion`, `non_fast_forward`, `pull_request`), policy check still passes.

---

## Remaining human step (needs org owner)

The failing `integratewiseai` Netlify checks stop only when the org-wide Netlify GitHub App stops having access to this repo. Either path works:

1. **GitHub (recommended):** [Org settings → GitHub Apps → Netlify → Configure (installation 124285122)](https://github.com/organizations/SpineInnovTech/settings/installations/124285122) → **Repository access** → **Only select repositories** → leave `spineworkspace-live` **out** of the list. (Or **Uninstall** the Netlify app entirely if no repo in the org needs Netlify.)
2. **Netlify:** Netlify → project **integratewiseai** → **Site configuration → Build & deploy → Continuous deployment** → **unlink** this GitHub repo (or Stop builds).

After either, open a fresh PR (or re-push) — the three `integratewiseai` checks should no longer appear (allow a few minutes for GitHub to refresh). Old results stay on old commits until a new push; that is expected.

> Only an **org owner** has rights to change the app's repository access or uninstall it. This session's token cannot narrow an `all`-scoped installation without affecting other repos, so no app change was attempted.

---

## Rollback

- **Vercel/Netlify re-link (if ever wanted):** re-install the app on the repo (Org settings → GitHub Apps → Configure → add `spineworkspace-live`), and re-link the project in the vendor dashboard.
- **vercel.json:** it was not changed; if ever removed, restore `{ "$schema": "https://openapi.vercel.sh/vercel.json", "git": { "deploymentEnabled": false } }` at repo root so the policy check passes.
- **Ruleset:** it was not changed; if ever edited, restore from `docs/evidence/2026-10-22/ruleset-25303833-before.json` via `gh api --method PUT repos/SpineInnovTech/spineworkspace-live/rulesets/25303833 --input <that file minus read-only fields>`.
- **This PR:** revert the merge or close the PR — it is docs-only, so reverting removes only documentation.
