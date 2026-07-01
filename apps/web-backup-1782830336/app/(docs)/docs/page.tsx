import { BookOpen, FileCode, Package, Webhook, ArrowRight, Zap } from "lucide-react"
import Link from "next/link"

const SECTIONS = [
  {
    icon: Zap,
    title: "Quickstart",
    description: "Get up and running with IntegrateWise in minutes.",
    href: "/docs/quickstart",
    cta: "Get started",
  },
  {
    icon: Package,
    title: "Core concepts",
    description: "Learn about projections, spines, connectors and the Twin Workbench.",
    href: "/docs/concepts",
    cta: "Read concepts",
  },
  {
    icon: FileCode,
    title: "API Reference",
    description: "Full REST & GraphQL reference with request/response examples.",
    href: "/docs/api",
    cta: "View reference",
  },
  {
    icon: Webhook,
    title: "Webhooks",
    description: "Subscribe to real-time events and build integrations.",
    href: "/docs/webhooks",
    cta: "View webhooks",
  },
]

const POPULAR = [
  { title: "Authentication overview", href: "/docs/api" },
  { title: "Setting up your first connector", href: "/docs/concepts" },
  { title: "Twin Workbench API", href: "/docs/api" },
  { title: "Webhook event catalog", href: "/docs/webhooks" },
  { title: "SDK reference — JavaScript", href: "/docs/sdks" },
  { title: "Data residency and privacy", href: "/docs/security" },
]

export default function DocsHubPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto space-y-10">
      {/* Hero */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-muted-foreground" />
          <h1 className="text-xl font-semibold text-foreground text-balance">IntegrateWise Documentation</h1>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Everything you need to integrate, automate, and scale on the IntegrateWise platform.
        </p>
      </div>

      {/* Section cards */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Browse docs</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SECTIONS.map((section) => {
            const Icon = section.icon
            return (
              <Link
                key={section.href}
                href={section.href}
                className="group flex flex-col gap-3 rounded-lg border border-border bg-card p-5 hover:border-primary/30 hover:bg-primary/4 transition-colors"
              >
                <Icon className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{section.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{section.description}</p>
                </div>
                <span className="text-xs text-primary font-medium flex items-center gap-1 mt-1">
                  {section.cta} <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Popular articles */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Popular articles</h2>
        <div className="rounded-lg border border-border bg-card divide-y divide-border overflow-hidden">
          {POPULAR.map((article) => (
            <Link
              key={article.title}
              href={article.href}
              className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors group"
            >
              <span className="text-sm text-foreground">{article.title}</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
