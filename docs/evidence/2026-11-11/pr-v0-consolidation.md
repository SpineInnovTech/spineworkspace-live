# PR and v0 consolidation candidate

This is a local integration record, not a published release. The founder requested all open PRs and v0 work be reconciled on 11 November. The founder subsequently authorized required CI for this candidate. The historical inventory below is retained; PR800 now contains the source integration and the [review repair batch](review-batch-verification.md) awaits fresh exact-head CI before landing.

## Source inventory

There are four open PRs: #786 (two frontend tiers), #788 (Lovable engineering MCP registration), #791 (canonical login) and #799 (dev → main Console repair). The live remote has 33 v0 branches; 27 are already ancestors of the repair baseline `6148b4726`. The remaining six are recorded below. `continuity/sessions` is not a source branch and is excluded.

| Source | Resolution in candidate |
| --- | --- |
| `v0/two-tier-frontends-gateway-contract` / #786 | Retain accepted ADR and move Estate planning views to Platform with an explicit operator gate and illustrative-data notice. Preserve the current verified organization-admin handoff. Preserve static command-center source under `docs/reference/v0`; route its old entry to real Control. |
| `v0/lovable-system-architecture-14a748ed` | Retain shared-host declarations and tests, and React 19 dependency alignment. Preserve the current Cloudflare runtime values; historical admin proxy/cutover stays a reference and cannot rewrite current customer administration. No unconfigured host is made public. |
| `v0/platform-canonical-login` / #791 | Its removal of the Platform session issuer and mock login is already present. Preserve the newer credential+actor binding, tenant selection and renewal fixes. Older session tests are retained as design lineage, with current identity-authority tests remaining executable. |
| `v0/platform-ui-designs-c240d0a3` | All 17 changed source/image files retained under `docs/reference/v0/platform-ui-designs`. Working Console pages, navigation, scope selection and auth recovery remain intact; hardcoded sample receipts and connection states are not activated. |
| `v0/product-review-b7db8ccf` | Obsolete Supabase/Clerk module is already absent in the repair candidate; deletion retained. |
| `v0/spineworkspace-repo-root-preview-6b7444e3` | Preserve script/patch under `docs/reference/v0`. Current Vercel configuration already has centralized frozen-lockfile bootstrapping. Do not activate the old per-service install loop, which continues unsafely after its lock timeout. |
| `cursor/lovable-mcp-config-ccc6` / #788 | Lovable registered as configured/on-demand engineering metadata, with its documented Cursor public OAuth client. No OAuth grant, project mutation or deployment is performed. |
| `dev` / #799 | Candidate baseline includes its source. Remote promotion remains pending. |

## Checks

- First #786 reconciliation: Platform typecheck, whole-workspace lint (19 tasks, zero errors; existing 1,617 Web warnings), strict architecture guards and diff check passed locally.
- Combined local fixture checks and selected frontend builds passed; see [final candidate evidence](consolidated-candidate.md). Remote PR landing and production publication remain pending.

- Shared-host declarations: 26 tests passed after workspace package links were bound to this isolated candidate. React lockfile regenerated with a 49-line targeted delta; installed-dependency package and selected frontend builds subsequently passed.

- Lovable registration matches the current vendor documentation. Global desk registry records it as disabled for global loading, with project-only on-demand configuration retained; native projection sync passed without OAuth. Seven old unknown capability hints are retained explicitly as unresolved hints rather than advertised semantic capability IDs. No candidate execution route was created. MCP/profile/capability validators pass after reconciliation.

- Final merge graph contains all 33 live v0 branch heads (see `v0-branch-inventory.json`). Generated package output is explicitly excluded, including validation symlinks; all 33 package builds and all 19 lint tasks pass after restoring clean local artifacts. These local commits have not been promoted.

The final reconciliation rechecked live remote heads: 33 v0 heads are included; four stale local remote-tracking refs are excluded from that count. The four open PRs remain open remotely. Local ancestry preservation and reviewable commits are not remote merges. The candidate includes subsequent owner and release repairs through `cad72c1103d40f28f52d19f84afcb9a740946f12`; final documentation and fixture harness packaging follows.
