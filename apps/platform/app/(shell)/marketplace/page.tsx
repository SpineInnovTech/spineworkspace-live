import { Store, Terminal, ArrowUpRight, Puzzle, Wrench } from 'lucide-react'

export const metadata = {
  title: 'Marketplace — IntegrateWise Platform',
}

const plugins = [
  {
    name: 'Revenue Copilot',
    desc: 'Pipeline hygiene, renewal signals, and stage proposals from CRM data.',
    installs: '3.1k',
  },
  {
    name: 'Incident Bridge',
    desc: 'Correlates gateway errors into incidents and drafts on-call escalations.',
    installs: '2.4k',
  },
  {
    name: 'Docs Gardener',
    desc: 'Finds stale workspace pages and proposes archive or refresh actions.',
    installs: '1.9k',
  },
  {
    name: 'Meeting Memory',
    desc: 'Turns brainstorming sessions into user, org, and agent memory.',
    installs: '1.6k',
  },
]

const mcpTools = [
  { name: 'spine.search', desc: 'AI Search across all connected sources' },
  { name: 'spine.connectors.list', desc: 'Enumerate the 64-connector catalog' },
  { name: 'omni.execute', desc: 'Run an approved action through the Omni Router' },
  { name: 'workspace.blocks.crud', desc: 'Read and propose workspace block edits' },
  { name: 'gateway.health', desc: 'Live health of spine workers and routes' },
  { name: 'memory.recall', desc: 'Recall user, org, or agent memory' },
]

export default function MarketplacePage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Marketplace</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Two activation paths: install plugins into your workspace, or expose
          platform capabilities to any agent via MCP.
        </p>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Puzzle className="size-4 text-primary" />
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Plugin marketplace
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {plugins.map((plugin) => (
            <div
              key={plugin.name}
              className="flex flex-col rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-8 items-center justify-center rounded-md bg-secondary">
                  <Store className="size-4 text-muted-foreground" />
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {plugin.installs} installs
                </span>
              </div>
              <h3 className="mt-3 text-sm font-medium">{plugin.name}</h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                {plugin.desc}
              </p>
              <button
                type="button"
                className="mt-3 self-start rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
              >
                Install plugin
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Wrench className="size-4 text-primary" />
            <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
              MCP marketplace — 19 tools published
            </h2>
          </div>
          <a
            href="https://mcp.integratewise.ai"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            mcp.integratewise.ai
            <ArrowUpRight className="size-3" />
          </a>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-2">
            <Terminal className="size-3.5 text-muted-foreground" />
            <span className="font-mono text-[11px] text-muted-foreground">
              mcp/server.json
            </span>
          </div>
          <ul className="divide-y divide-border">
            {mcpTools.map((tool) => (
              <li
                key={tool.name}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5"
              >
                <code className="font-mono text-xs text-primary">
                  {tool.name}
                </code>
                <span className="text-xs text-muted-foreground">
                  {tool.desc}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
