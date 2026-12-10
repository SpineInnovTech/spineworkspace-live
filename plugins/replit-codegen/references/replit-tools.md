# Replit MCP tools: what each does and how the guard treats it

Server: `https://mcp.replit.com/server/mcp` (Streamable HTTP, OAuth with protected-resource discovery,
scopes `apps:read apps:write`). In claude.ai and Claude apps it is the Replit connector; in the CLI add
it with `claude mcp add --transport http replit https://mcp.replit.com/server/mcp` and authenticate in
`/mcp`. The tools then appear as `mcp__<server>__<tool>`; the guard matches any server whose name
contains "replit".

| Tool | What it does | Cost | Guard |
| --- | --- | --- | --- |
| `search_apps` | Find Repls you can edit by title, URL or recency; returns `replId`, title, URL | none | passes |
| `list_app_files` | One directory of a Repl, like `ls`; `node_modules` and build folders left out. May wake the Repl | none | passes |
| `read_app_file` | One text file, about 100 KB at most, exactly as it is in the Repl now | none | passes |
| `ask_question` | Question to the Repl's Agent; the answer is prose. Visible in the Repl's Agent chat. Long answers return phase `working` with a `turnId`: call again with that `turnId` to keep waiting | Agent usage | configured Repls only |
| `update_app_using_prompt` | The Repl's Agent changes the Repl from `changeDescription` (+ `userQuotes`) | Agent usage, billed by Replit | configured Repls only |
| `create_app_from_prompt` | A new Repl, blank or a remix (`sourceReplId`) | Agent usage | project `createApps` (default ask) |
| `import-claude-design-from-url` | Imports a Claude Design export as a new Repl | Agent usage | project `createApps` (default ask) |
| `publish_app` | Puts the Repl live at a public URL (Autoscale on first publish) | hosting | project `publish` (default ask) |
| `get_publish_status`, `get-design-import-job-status` | Status reads | none | passes |
| `submit_feedback` | Feedback to Replit about a tool failure | none | passes |

There is no diff, git or file-write tool. That is why the plugin snapshots files with `read_app_file`
before and after the Agent runs and merges the difference locally (`scripts/replit-delta.mjs`).

## Observed behaviour

- `read_app_file` returns the raw file text with no line numbers or wrapper (checked 2026-12-10 on a
  `.replit` file). Write it to the snapshot exactly as returned.
- Replit adds its own sections to `.replit` (for example `[nix]` and `[agent]`), so a Repl's `.replit`
  rarely equals the repository's. The audit protects `.replit`, `replit.nix` and `replit.md`.
- `ask_question` can time out after about 60 seconds; use the returned `turnId` rather than asking again.
  On a Repl whose Agent has a paused task, a question can resume that task's narration.
- Not yet observed: whether `update_app_using_prompt` returns before the Agent has finished. If its
  result says the Agent is still working, do not send a second update (it would queue another change).
  Wait, then confirm with `list_app_files` and `read_app_file`, which cost nothing. Record what you see
  here when you learn it.
