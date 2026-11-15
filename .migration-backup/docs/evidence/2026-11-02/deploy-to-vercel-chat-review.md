# Review of the "deploy-to-vercel" chat — 2026-11-02

- Owner: v0 agent, this chat (`v0/sync-latest-dev`), at the user's request
- Source: v0 chat `jl1G3JLMC6p` ("deploy-to-vercel"), same team, messages from 2026-11-01T20:25Z through 2026-11-02T10:03Z (100 most recent messages; older history exists beyond that window and was not read)
- Nature of this evidence: a read-only review of another agent session's own self-reported actions and conclusions. Nothing below was independently re-verified by this chat unless stated. Treat it as a lead, not a confirmed result.

## Findings relevant to the go-live checklist

**1. Shared database across Preview, Development and Production (relevant to gate 3).** That chat's own assistant stated: "Preview isn't isolated: Preview, Development and Production all use the same `SPINE_DATABASE_URL`, and Neon branching will fail again until the Spine Neon project is connected." A separate, auth-only Neon project was connected during that session, but the user chose to keep the existing `SPINE_DATABASE_URL` as the source of truth — which does not fix the isolation gap. Until the actual Spine Neon project supports branching, any Preview activity reads and writes the same data as Production. Treat this as a blocking item for gate 3, not just a note.

**2. The `apps/activation` entry point explains part of gate 5's "activation host".** Across that session, the Vercel project/preview repeatedly rooted itself at `apps/activation` (producing `NOT_AUTHORIZED`), when the intended public entry point is `apps/marketing`, which hands off to `apps/web` for sign-in/onboarding/workspace. Multiple fixes were tried (editing the activation dev script, re-importing the chat against the existing Vercel project at the repo root) and none stuck — the last message in that chat (2026-11-02T10:03:58Z) states the new re-imported chat "still cannot set its starting folder from here." As of that chat's last message, **this is unresolved**, and the v0 project-import API has no field to set a monorepo root directory after the fact. Fixing it needs either the Vercel dashboard (Project Settings → Root Directory) or equivalent monorepo config, by someone with dashboard access.

**3. Independent third confirmation of the MCP scope mismatch.** That chat separately found: "I found one concrete mismatch: the MCP resour[ce]…" (message cut off in the digest, but timed 2026-11-02T04:02Z) — consistent with this chat's own [public surface probe](public-surface-probe.md) Finding B and the earlier pasted ChatGPT/Codex audit. Three independent sessions now agree the scope contract is broken live.

## Not a checklist gate, but urgent

**A database password was pasted in plaintext into that chat.** At 2026-11-02T03:35:57Z the user pasted a full Neon `postgresql://` connection string including the `neondb_owner` password (host `ep-polished-meadow-awdoz02w-pooler…`). That chat's assistant correctly declined to reuse, store or repeat it, and told the user to rotate it. I have **not** independently verified the rotation happened — I'm not reproducing the string here either. Please confirm that credential was rotated in the Neon dashboard.

## Process risk, not a gate

**Multiple chats are working on this repo concurrently.** At 2026-11-02T04:48Z, that chat's own assistant reported finding "eight project chats plus a related startup-error thread" touching SpineWorkspace, several repeating connector/model-routing/activation work, with an explicit but seemingly incomplete request from the user to consolidate everything into that one chat. This chat (`v0/sync-latest-dev`) is evidently one of the still-separate threads. Concurrent chats pushing branches, redeploying, or rolling back the same Cloudflare Workers or Vercel project independently of each other is a real collision risk — e.g., that chat's gateway-adjacent Vercel redeploy attempts and this chat's read-only Cloudflare inspection of `spineworkspace-gateway` were unrelated, but a future write from either side could race the other. Recommend picking one chat as the point of coordination for release actions (deploys, rollbacks, branch pushes) before more of this proceeds in parallel.

## Also observed, not currently actionable from here

- Vercel Connect connectors are being set up for real per-user access (Linear attached as `linear/spine-support-desk`, `scl_Hwi51G9NbU7GDEQf5vEmA`; Pipedrive was next), moving off the existing Composio-based connections (Pipedrive `cz-crm`, Linear `cz-support`). This is forward feature work, not a blocker.
- A "PR auto-approval" change was requested; that chat found GitHub bot approvals currently disabled. Worth confirming this doesn't weaken the project's existing manual-approval culture before it ships.
