import { Clock, User, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { myWork, type WorkItem } from "@/lib/data";

export const metadata = {
  title: "My Work — SpineWorkspace Platform",
};

const statusConfig: Record<WorkItem["status"], { label: string; cls: string }> = {
  "in-progress": { label: "In Progress", cls: "bg-primary/10 text-primary" },
  blocked: { label: "Blocked", cls: "bg-destructive/10 text-destructive" },
  review: { label: "Review", cls: "bg-success/10 text-success" },
  done: { label: "Done", cls: "bg-muted text-muted-foreground" },
};

export default function MyWorkPage() {
  const active = myWork.filter((w) => w.status !== "done");
  const done = myWork.filter((w) => w.status === "done");

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">My Work</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your active items across all projections. Twin proposes; you decide.
        </p>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Active — {active.length}
        </h2>
        <ul className="flex flex-col gap-2">
          {active.map((item) => (
            <WorkCard key={item.id} item={item} />
          ))}
        </ul>
      </section>

      {done.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Done — {done.length}
          </h2>
          <ul className="flex flex-col gap-2 opacity-60">
            {done.map((item) => (
              <WorkCard key={item.id} item={item} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function WorkCard({ item }: { item: WorkItem }) {
  const cfg = statusConfig[item.status];
  return (
    <li className="group rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:border-muted-foreground/30">
      <div className="flex items-start justify-between gap-3">
        <p className="flex-1 text-sm font-medium text-foreground leading-snug">{item.title}</p>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${cfg.cls}`}
          >
            {cfg.label}
          </span>
          <ArrowUpRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="mt-2 flex items-center gap-4 font-mono text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <User className="size-3" />
          {item.owner}
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="size-3" />
          {item.due}
        </span>
        <span className="text-muted-foreground/60">{item.projection}</span>
      </div>
    </li>
  );
}
