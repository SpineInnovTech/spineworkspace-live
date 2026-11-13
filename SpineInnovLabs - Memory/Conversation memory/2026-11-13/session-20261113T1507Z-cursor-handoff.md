# Session handoff — platform catalog ownership

- Branch: `cursor/pixel-perfect-platform-df70`
- Goal: pixel-perfect platform console. Verdict stays PARTIALLY COMPLETE.
- This slice: retired `/platform/*` urls share `apps/platform/lib/legacy-platform-redirects.json`. `/platform/mcp-pool` opens `/capabilities/mcp-pool`. `/context/mappings` opens `/configure/mappings`. `/context/sources` opens `/context`. `/extensions` opens `/integrate/marketplace`.
- Left on the older board because the catalog page reads a different contract: `/knowledge`, `/audit`, `/billing`, `/security`, `/usage`, `/organization`, `/workspaces`, `/automations`.
- Proof: platform `tsc --noEmit` clean. Route manifest and section evidence tests 19/19. Evidence check clean. Authenticated console was not opened.
- Do not deploy. Do not mix this into the surfaces extraction pull request.
