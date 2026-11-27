# IntegrateWise Continuity (`iw-continuity`)

One memory and one always-on agent across every Claude app.

- **Memory:** every Claude app and the Hermes agent read and write one Supermemory namespace,
  `integratewise`. Nothing keeps its own silo.
- **Agent:** the founder's Hermes agent on Nous Portal runs all the time. This plugin's gateway lets any
  Claude app hand it work with `hermes_ask`.
- **Protocol:** two skills tell Claude how to use both: `continuity` (load at the start, save a handoff
  card at milestones, newer decisions win) and `nous-hermes` (when and how to delegate).

"Hermes" here always means **Nous Research's Hermes Agent**, an external agent. It is not
`services/hermes`, the SpineWorkspace execution service. Names in this plugin say `nous-hermes` to
keep the two apart.

```text
 claude.ai · Claude desktop · Cowork · Claude Code (CLI and cloud)
     │  skills: continuity, nous-hermes
     ├──── Supermemory (official plugin in Claude Code, official connector elsewhere)
     │         namespace "integratewise"  ◄──── Hermes memory provider (same namespace)
     └──── Hermes gateway (this plugin)  ──►  Hermes Agent API server on Nous Portal
              stdio in Claude Code / desktop     POST /v1/responses, X-Hermes-Session-Key
              Cloudflare Worker for claude.ai
```

## When Claude's usage limit is reached: continue the same session on OpenRouter

This is the immediate fallback, tested live (`docs/evidence/2026-11-27/claude-continuity-fallback.md`).
Claude Code keeps every session under `~/.claude/projects`; `--continue` or `--resume <id>` reopens it
whatever model serves the next turn. Only the provider changes.

```bash
plugins/iw-continuity/fallback/claude-on-openrouter.sh --continue
```

- It needs `OPENROUTER_API_KEY`. In a Claude cloud session that has the OpenRouter network secret, set
  `OPENROUTER_API_KEY=proxy-injected`; the proxy supplies the real key.
- The default model is free (`nvidia/nemotron-3-ultra-550b-a55b:free`) because the OpenRouter account has
  no purchased credits: paid models return HTTP 402 until credits are bought. After buying credits, set
  `IW_FALLBACK_MODEL=anthropic/claude-sonnet-5.5`, which behaves closest to Claude.
- On your own computer, OpenRouter's Ori does the same with OAuth sign-in and no key to paste:
  `ori claude --model <model> --continue` (installer: `install-ori-harness` skill of the OpenRouter plugin).
- Switching to another tool instead (opencode with `opencode.json`, Codex, Hermes) keeps the *work* but not
  the session: there, start with `/continuity-read` or the latest handoff card.

## Memory across tools and apps

The plugin writes no memory code of its own. Recall and capture come from Supermemory's official
Claude Code plugin and connector, and from Hermes's own Supermemory provider. This plugin aligns
them on one namespace and adds the one missing piece, the gateway to Hermes.

## What is in the plugin

| Part | Purpose |
| --- | --- |
| `fallback/claude-on-openrouter.sh` | Continue the same Claude Code session on OpenRouter when Claude's usage limit is reached |
| `skills/continuity` | Cross-app protocol: namespace, start-of-conversation recall, handoff card format, conflict rule |
| `skills/nous-hermes` | When to delegate to Hermes, how to write the request, what to do on failure |
| `.mcp.json` → `gateway/stdio.mjs` | The `nous-hermes` MCP server for Claude Code and Claude desktop (Node 18+, no dependencies) |
| `gateway/worker.mjs` | The same gateway as a Cloudflare Worker, for claude.ai web and mobile |
| `gateway/core.mjs` | Shared MCP handler and Hermes client (`hermes_ask`, `hermes_status`) |

## Setup

Do the steps once. Each says where it happens.

### 1. Supermemory (supermemory.ai console)

Create an API key. The shared namespace is `integratewise`; it is created on first write.

### 2. Hermes on Nous Portal (the agent's terminal or config panel)

Enable the API server and point Hermes's memory at the same namespace:

```bash
# ~/.hermes/.env on the agent
API_SERVER_ENABLED=true
API_SERVER_KEY=<a long random key: this becomes HERMES_API_KEY>
SUPERMEMORY_API_KEY=<your Supermemory key>
```

```bash
hermes plugins install supermemory
hermes config set memory.provider supermemory
```

Then set the Supermemory provider's `namespace` to `integratewise` and `memory_scope` to `shared`
(the config panel, or `$HERMES_HOME/supermemory/config.json`). `shared` matters: with `user` scope,
requests through the API server would get their own namespace and Claude would not see them.

Restart the gateway (`hermes gateway`). Note the agent's public address: it becomes `HERMES_API_URL`.

**Hermes Cloud (Nous Portal) is different.** Checked on 2026-11-27: the hosted agent's address answers
every path, `/v1/*` included, with a redirect to Nous sign-in, and a bearer key is not accepted. So the
gateway cannot reach a Hermes Cloud agent with a key. Two ways that do work:

- manage Hermes Cloud agents from any Claude app with Nous's own MCP server: add the custom connector
  `https://portal.nousresearch.com/mcp` (OAuth). Its tools list agents, show status and cost, start,
  stop, restart, and update an agent's environment; they do not send the agent a task;
- run the gateway against a Hermes you host yourself (local, Docker or a VPS) with the API server
  enabled, or start one with `ori hermes`.

### 3. Claude Code on your computer (CLI and desktop app)

```bash
claude plugin marketplace add supermemoryai/claude-supermemory
```

```bash
claude plugin install supermemory@supermemory-plugins
```

```bash
claude plugin marketplace add SpineInnovTech/spineworkspace-live --sparse .claude-plugin plugins
```

```bash
claude plugin install iw-continuity@integratewise
```

Add to `~/.claude/settings.json`:

```json
{
  "env": {
    "SUPERMEMORY_REPO_TAG": "integratewise",
    "HERMES_API_URL": "https://<your agent's address>"
  }
}
```

Put the two keys in your shell profile, not in a file inside a repository:
`export SUPERMEMORY_CC_API_KEY=sm_...` (or let the Supermemory plugin's browser sign-in store it) and
`export HERMES_API_KEY=<API_SERVER_KEY>`.

`SUPERMEMORY_REPO_TAG` is optional. Without it, the Supermemory plugin keeps one memory per repository,
and Supermemory's Claude Code, Codex, OpenCode and Cursor plugins share that same repository container.
That is the right scope for coding work continuing in another tool. Set `SUPERMEMORY_REPO_TAG=integratewise`
only if coding sessions and the chat apps should share one memory.

### 4. Claude Code in the cloud (claude.ai/code)

Upload this plugin to your claude.ai account so it syncs into cloud sessions, the way the OpenRouter
plugin already does. Then, on the cloud environment:

- variables: `SUPERMEMORY_REPO_TAG=integratewise`, `HERMES_API_URL=https://<agent address>`, and
  placeholder keys `SUPERMEMORY_CC_API_KEY=sm_proxy` and `HERMES_API_KEY=proxy`;
- network secrets (the proxy injects the real keys): `api.supermemory.ai` and `mcp.supermemory.ai`
  (Authorization: Bearer, your Supermemory key), and the agent's host (Authorization: Bearer, the
  `API_SERVER_KEY`);
- allowed hosts: the same three.

### 5. claude.ai (web and mobile), Claude desktop chat, Cowork

1. **Memory:** Settings → Connectors → Add custom connector → `https://mcp.supermemory.ai/mcp`, sign in
   with OAuth. Connectors also reach Claude Code cloud sessions.
2. **Skills:** upload `skills/continuity` and `skills/nous-hermes` (Settings → Capabilities → Skills). Cowork
   gets them with the plugin upload.
3. **Hermes (optional, web and mobile only):** deploy the Worker (below) and add a second custom
   connector at `https://<worker>/mcp/<GATEWAY_TOKEN>`.
4. Optional: add a line to your profile preferences: "Use the continuity skill at the start of
   IntegrateWise conversations and save a handoff before I stop."

### Deploying the Worker (needs the founder's approval)

```bash
cd plugins/iw-continuity/gateway
```

```bash
wrangler secret put GATEWAY_TOKEN -c wrangler.example.toml
```

```bash
wrangler secret put HERMES_API_KEY -c wrangler.example.toml
```

Set `HERMES_API_URL` in `wrangler.example.toml`, then:

```bash
wrangler deploy -c wrangler.example.toml
```

## Security and trade-offs

- **The Hermes key never leaves the gateway.** Claude apps only see `hermes_ask` and `hermes_status`.
- **The Worker uses a capability URL.** claude.ai custom connectors cannot send a static header, so the
  token is part of the connector URL (`/mcp/<token>`, 32+ characters, compared in constant time). Anyone
  with the URL can drive Hermes. Rotate `GATEWAY_TOKEN` if the URL leaks. The upgrade path is One Auth
  OAuth on the gateway.
- **Supermemory's Claude Code plugin captures whole sessions** (credential-redacted), not curated
  summaries. That is why this uses the personal `integratewise` namespace. The repository's curated
  `spineworkspace` namespace (Runtime Invariant #16, `pnpm continuity:handoff`) is untouched.
- **Hermes acts on your accounts.** `hermes_ask` can make Hermes send messages or run tools. The
  `nous-hermes` skill tells Claude to confirm outward-facing actions first.

## Verified and not verified

Verified live on 2026-11-27 (`docs/evidence/2026-11-27/claude-continuity-fallback.md`):

- a Claude Code session started on Claude, then resumed under the same session ID on OpenRouter, recalled
  a codeword given only to Claude and fixed a bug with Claude Code's Read and Edit tools;
- the shipped wrapper `fallback/claude-on-openrouter.sh` resumed the same session and recalled both;
- Supermemory accepted a handoff card in the `integratewise` namespace (HTTP 200, `queued`).

Verified by tests: `node --test plugins/iw-continuity/gateway/gateway.test.mjs plugins/iw-continuity/fallback/fallback.test.mjs`
(20/20). The stdio test runs the real gateway process against a local server shaped like the documented
Hermes API.

Not verified yet:

- reading the Supermemory card back (the check was stopped before it finished);
- the gateway against a live Hermes API server (the Hermes Cloud agent is behind Nous sign-in; see step 2);
- the exact `/v1/responses` payload of a live Hermes (the client also accepts the chat-completions shape);
- that the claude.ai Supermemory connector accepts `containerTag` on every tool (the official Claude
  Code plugin passes it; the skill says what to do if it is rejected).

## Where this came from

- `sypsyp97/claude-hermes`: its memory layers (identity, episodes, explicit facts, consolidation) shaped
  the protocol. Its daemon is not used: it would be a second, local memory silo.
- OpenRouter's plugin stays installed for model and usage skills. Hermes can use OpenRouter as its model
  provider; it is not on the continuity path.
