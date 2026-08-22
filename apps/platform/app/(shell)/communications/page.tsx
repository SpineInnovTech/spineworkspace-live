import { MessageSquare, Circle } from "lucide-react";
import { resolveActor } from "@/lib/server/session";
import { fetchWorkbench } from "@/lib/server/gateway";

export const metadata = {
  title: "Communications — Spine Workspace",
};

interface Conversation {
  id: string;
  channel: string;
  source: string;
  preview: string;
  at: string;
  unread: boolean;
}

function relativeTime(iso: string): string {
  const age = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(age / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default async function CommunicationsPage() {
  const actor = await resolveActor(new Request("http://localhost"));
  let conversations: Conversation[] = [];

  if (actor) {
    const result = await fetchWorkbench(actor);
    if (result.ok) {
      const activities = result.data.activities.filter(
        (a) => a.type === "notification" || a.type === "message" || a.source === "slack" || a.source === "email",
      );
      conversations = activities.slice(0, 20).map((a) => ({
        id: a.id,
        channel: a.title,
        source: a.source || "Spine",
        preview: a.description || a.title,
        at: relativeTime(a.updatedAt || a.createdAt),
        unread: a.status !== "done",
      }));
    }
  }

  const unread = conversations.filter((c) => c.unread).length;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Communications</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cross-channel continuity — {unread} unread across all sources.
        </p>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Inbox
          </h2>
        </div>
        {conversations.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            No communications yet. Connect messaging sources to see them here.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {conversations.map((conv) => (
              <li
                key={conv.id}
                className="flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/40"
              >
                <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary">
                  <MessageSquare className="size-3.5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{conv.channel}</p>
                    {conv.unread && (
                      <Circle className="size-2 fill-primary text-primary" aria-label="Unread" />
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{conv.preview}</p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="font-mono text-[11px] text-muted-foreground">{conv.at}</span>
                  <p className="mt-0.5 font-mono text-[10px] text-muted-foreground/60">
                    {conv.source}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
