import { Hash, MessageSquare, Bot, AtSign, ArrowRight, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const CHANNELS = [
  { name: "general", unread: 3, members: 24, href: "/chat/general" },
  { name: "engineering", unread: 0, members: 11, href: "/chat/engineering" },
  { name: "cs-team", unread: 7, members: 8, href: "/chat/cs-team" },
]

const ACTIVITY = [
  { who: "Alex M.", channel: "general", preview: "Just shipped the new connector — feedback welcome!", time: "2m" },
  { who: "Sarah K.", channel: "cs-team", preview: "Renewal call notes from Acme are in Docs", time: "14m" },
  { who: "Dev Bot", channel: "engineering", preview: "Deploy to staging completed ✓", time: "1h" },
  { who: "Jamie R.", channel: "general", preview: "Q3 planning doc is ready for review", time: "3h" },
]

export default function ChatHubPage() {
  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground text-balance">Chat</h1>
          <p className="text-sm text-muted-foreground mt-1">Channels, threads, and AI — all in one stream.</p>
        </div>
        <Button size="sm" className="gap-1.5" asChild>
          <Link href="/chat/ai">
            <Bot className="h-3.5 w-3.5" /> AI Assistant
          </Link>
        </Button>
      </div>

      {/* Channels */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Channels</h2>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 px-2 text-muted-foreground" asChild>
            <Link href="/chat">Browse all <ArrowRight className="h-3 w-3" /></Link>
          </Button>
        </div>
        <div className="rounded-lg border border-border bg-card divide-y divide-border overflow-hidden">
          {CHANNELS.map((ch) => (
            <Link
              key={ch.name}
              href={ch.href}
              className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
            >
              <Hash className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              <span className="text-sm font-medium text-foreground flex-1">#{ch.name}</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Users className="h-3 w-3" /> {ch.members}
              </span>
              {ch.unread > 0 && (
                <Badge className="h-5 min-w-5 px-1.5 text-[10px] font-semibold rounded-full">{ch.unread}</Badge>
              )}
            </Link>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent activity</h2>
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 px-2 text-muted-foreground" asChild>
            <Link href="/chat/mentions"><AtSign className="h-3 w-3" /> Mentions</Link>
          </Button>
        </div>
        <div className="rounded-lg border border-border bg-card divide-y divide-border overflow-hidden">
          {ACTIVITY.map((a, i) => (
            <div key={i} className="flex items-start gap-3 px-4 py-3">
              <MessageSquare className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  <span className="text-xs font-medium text-foreground">{a.who}</span>
                  <span className="text-[10px] text-muted-foreground">in #{a.channel}</span>
                </div>
                <p className="text-xs text-muted-foreground truncate leading-relaxed">{a.preview}</p>
              </div>
              <span className="text-[10px] text-muted-foreground flex-shrink-0">{a.time}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
