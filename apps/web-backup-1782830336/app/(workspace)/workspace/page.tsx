import { FolderKanban, MessageSquare, FileText, Users, Plus, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

const RECENTS = [
  { type: "project", name: "Q3 GTM Rollout", href: "/workspace/projects", meta: "Updated 2h ago" },
  { type: "doc", name: "Onboarding Runbook v2", href: "/workspace/docs", meta: "Updated yesterday" },
  { type: "thread", name: "Pricing strategy sync", href: "/workspace/threads", meta: "3 replies" },
  { type: "project", name: "Integration partner program", href: "/workspace/projects", meta: "Updated 3d ago" },
]

const QUICK_LINKS = [
  { href: "/workspace/projects", icon: FolderKanban, label: "Projects", description: "Track work across teams" },
  { href: "/workspace/threads", icon: MessageSquare, label: "Threads", description: "Async discussions" },
  { href: "/workspace/docs", icon: FileText, label: "Docs", description: "Shared knowledge base" },
  { href: "/workspace/people", icon: Users, label: "People", description: "Team directory" },
]

const TYPE_ICON: Record<string, React.ElementType> = {
  project: FolderKanban,
  doc: FileText,
  thread: MessageSquare,
}

export default function WorkspaceHubPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground text-balance">Workspace</h1>
          <p className="text-sm text-muted-foreground mt-1">Projects, docs, and collaboration — all in one place.</p>
        </div>
        <Button size="sm" className="gap-1.5">
          <Plus className="h-3.5 w-3.5" /> New project
        </Button>
      </div>

      {/* Quick links */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Quick access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon
            return (
              <Link
                key={link.href}
                href={link.href}
                className="group flex flex-col gap-2 rounded-lg border border-border bg-card p-4 hover:border-primary/30 hover:bg-primary/4 transition-colors"
              >
                <Icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <div>
                  <p className="text-sm font-medium text-foreground">{link.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{link.description}</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Recents */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent</h2>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 px-2 text-muted-foreground" asChild>
            <Link href="/workspace/projects">View all <ArrowRight className="h-3 w-3" /></Link>
          </Button>
        </div>
        <div className="rounded-lg border border-border bg-card divide-y divide-border overflow-hidden">
          {RECENTS.map((item, i) => {
            const Icon = TYPE_ICON[item.type] ?? FolderKanban
            return (
              <Link
                key={i}
                href={item.href}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
              >
                <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                <span className="text-sm text-foreground flex-1 truncate">{item.name}</span>
                <span className="text-xs text-muted-foreground flex-shrink-0">{item.meta}</span>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
