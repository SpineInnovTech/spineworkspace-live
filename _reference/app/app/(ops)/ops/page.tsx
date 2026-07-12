import { Activity, AlertTriangle, Server, BookOpen, CheckCircle2, Clock, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const STATUS_ITEMS = [
  { service: "API Gateway", status: "operational", latency: "42ms" },
  { service: "Auth Service", status: "operational", latency: "18ms" },
  { service: "Data Pipeline", status: "degraded", latency: "340ms" },
  { service: "Webhook Relay", status: "operational", latency: "89ms" },
  { service: "Notification Queue", status: "operational", latency: "12ms" },
]

const INCIDENTS = [
  { id: "INC-301", title: "Data Pipeline elevated latency", severity: "medium", age: "1h 12m" },
  { id: "INC-300", title: "Auth token refresh delay — resolved", severity: "resolved", age: "6h ago" },
]

const QUICK_LINKS = [
  { href: "/ops/incidents", icon: AlertTriangle, label: "Incidents" },
  { href: "/ops/deployments", icon: Server, label: "Deployments" },
  { href: "/ops/runbooks", icon: BookOpen, label: "Runbooks" },
]

const SEVERITY_STYLES: Record<string, string> = {
  critical: "border-red-300 text-red-700 bg-red-50",
  high: "border-orange-300 text-orange-700 bg-orange-50",
  medium: "border-amber-300 text-amber-700 bg-amber-50",
  resolved: "border-emerald-300 text-emerald-700 bg-emerald-50",
}

export default function OpsHubPage() {
  const degradedCount = STATUS_ITEMS.filter((s) => s.status === "degraded").length

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground text-balance">Ops Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {degradedCount > 0
              ? `${degradedCount} service${degradedCount > 1 ? "s" : ""} degraded — investigate below.`
              : "All systems are operational."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {QUICK_LINKS.map((l) => {
            const Icon = l.icon
            return (
              <Button key={l.href} variant="outline" size="sm" className="h-8 gap-1.5 text-xs" asChild>
                <Link href={l.href}><Icon className="h-3.5 w-3.5" />{l.label}</Link>
              </Button>
            )
          })}
        </div>
      </div>

      {/* Service status */}
      <section>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Service status</h2>
        <div className="rounded-lg border border-border bg-card divide-y divide-border overflow-hidden">
          {STATUS_ITEMS.map((item) => (
            <div key={item.service} className="flex items-center px-4 py-3 gap-3">
              {item.status === "operational"
                ? <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                : <Activity className="h-4 w-4 text-amber-500 flex-shrink-0 animate-pulse" />
              }
              <span className="text-sm text-foreground flex-1">{item.service}</span>
              <span className="text-xs text-muted-foreground">{item.latency}</span>
              <Badge
                variant="outline"
                className={`text-[10px] px-1.5 py-0 font-medium ${item.status === "operational" ? "border-emerald-300 text-emerald-700 bg-emerald-50" : "border-amber-300 text-amber-700 bg-amber-50"}`}
              >
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </section>

      {/* Active incidents */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Incidents</h2>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 px-2 text-muted-foreground" asChild>
            <Link href="/ops/incidents">View all <ArrowRight className="h-3 w-3" /></Link>
          </Button>
        </div>
        <div className="rounded-lg border border-border bg-card divide-y divide-border overflow-hidden">
          {INCIDENTS.map((inc) => (
            <Link
              key={inc.id}
              href="/ops/incidents"
              className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
            >
              <span className="text-xs font-mono text-muted-foreground flex-shrink-0">{inc.id}</span>
              <span className="text-sm text-foreground flex-1 truncate">{inc.title}</span>
              <span className="text-xs text-muted-foreground flex-shrink-0 flex items-center gap-1">
                <Clock className="h-3 w-3" />{inc.age}
              </span>
              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 font-medium flex-shrink-0 ${SEVERITY_STYLES[inc.severity] ?? ""}`}>
                {inc.severity}
              </Badge>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
