import { MessageSquare, Circle } from "lucide-react";
import { conversations } from "@/lib/data";

export const metadata = {
  title: "Communications — SpineWorkspace Platform",
};

export default function CommunicationsPage() {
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
      </section>
    </div>
  );
}
