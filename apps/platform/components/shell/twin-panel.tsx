import { Bot } from "lucide-react";

/** No authoritative Twin conversation is connected to this shell yet. */
export function TwinPanel() {
  return (
    <aside
      id="platform-twin"
      aria-label="Your Twin"
      className="hidden w-80 shrink-0 flex-col border-l border-border bg-card md:flex"
    >
      <div className="flex h-14 items-center gap-2 border-b border-border px-4">
        <Bot className="size-4 text-primary" />
        <h2 className="text-sm font-medium">Your Twin</h2>
      </div>
      <p className="p-4 text-sm text-muted-foreground" role="status">
        Twin conversation is not available in this view yet.
      </p>
    </aside>
  );
}
