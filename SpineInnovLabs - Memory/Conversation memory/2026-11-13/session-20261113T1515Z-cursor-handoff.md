# Session handoff — console frame for remaining board pages

- Branch: `cursor/pixel-perfect-platform-df70`
- Goal: pixel-perfect platform console. Verdict stays PARTIALLY COMPLETE.
- This slice: `/knowledge`, `/memory`, `/adaptation`, `/audit`, `/automations`, `/billing`, `/developer`, `/health`, `/organization`, `/roles`, `/security`, `/usage`, and `/workspaces` render inside `ConsolePage` with `BoardSurfaceView framed`. The board keeps its read contract and skips the second heading. Billing and developer Settings links open `/developers/keys`. The context empty state links to Integration Manager, activation, and Twin. Tenant readiness opens `/admin/organizations`.
- Proof: platform `tsc --noEmit` clean. Board surface and route manifest tests 24/24. Evidence check clean. `GET /knowledge` on the local dev server returns the One Access sign-in gate. The framed heading was rendered in the component test, not in an authenticated browser.
- Do not deploy. Do not mix this into the surfaces extraction pull request. Do not add a session bypass.
