# Repository Steward

Repo-level automation for `spineworkspace-live`: Repository Steward + Maintenance
Controller. Broader than the runtime-conformance suite (`services/conformance`) —
it keeps the repo clean, buildable, secure, internally consistent, and moving
toward release without redesigning it.

## Files

| File | Purpose |
| --- | --- |
| `INSTRUCTION.md` | Canonical run instruction — the prompt every steward run executes |
| `state.json` | Persistent automation state (seed). Live mutable state is maintained on the `automation/steward-state` branch, per INSTRUCTION.md Appendix B |
| `README.md` | This file — how to run and schedule the steward |

## How to run

### Option A — Devin Cloud automation (recommended)

Create one scheduled automation in Devin (devin.ai → Automations):

- **Trigger:** schedule, `FREQ=DAILY` (a single daily run covers all three clock
  tiers — the steward decides DAILY/WEEKLY scope from `lastDailyRunAt` /
  `lastWeeklyRunAt` in state).
- **Action:** new session on `spineworkspace/spineworkspace-live` with prompt:

  ```text
  Read .github/steward/INSTRUCTION.md and execute it exactly for
  spineworkspace/spineworkspace-live. Follow its Maintenance clocks, state
  protocol (Appendix B), command surface (Appendix A), and constraints
  (Appendix C). Produce the §24 report as your final output.
  ```

A second automation on `FREQ=WEEKLY` is unnecessary — the weekly tier activates
automatically when `lastWeeklyRunAt` is ≥ 7 days old. More frequent than daily
is allowed: extra runs still do the EVERY-RUN tier and skip clocked work.

### Option B — Local via Devin CLI

```bash
scripts/repository-steward.sh
```

Runs `devin` non-interactively with the instruction file as the prompt.
Schedule it with cron/launchd if you want it unattended, e.g. daily at 09:00:

```cron
0 9 * * * cd /path/to/spineworkspace-live && scripts/repository-steward.sh >> /tmp/repository-steward.log 2>&1
```

Requires `devin auth login` once. Permission mode defaults to `smart`
(auto-runs actions a fast model judges safe); edit the script to change it.

### Option C — Any other agent

The instruction is tool-agnostic. Point any repo-capable agent at
`.github/steward/INSTRUCTION.md` with write access to this repo. It must be
able to create branches/PRs (maintenance fixes) and push to the
`automation/steward-state` branch (state + run reports).

## What a run produces

- The §24 compact report (session output; durable copy committed to
  `automation/steward-state:reports/`).
- Updated `state.json` on `automation/steward-state`.
- Optionally: small focused maintenance PRs (§21 allow-list only — formatting,
  unused imports, stale doc labels, confirmed generated/cache removal, etc.).
- Escalations only — never auto-applied — for anything in §22 (architecture,
  auth model, tenant boundary, destructive migrations, secrets rotation, …).
