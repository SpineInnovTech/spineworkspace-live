"use client";

import { ArrowRight, Boxes, CheckCircle2, Sparkles } from "lucide-react";

export function ProductView({
  productId,
  title,
  subtitle,
}: {
  productId: string;
  title: string;
  subtitle: string;
}) {
  const capabilities = [
    "Spine-backed context",
    "Role-specific projection",
    "Governed Twin actions",
  ];

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-2xl border border-border bg-white border-[var(--iw-border)] p-6">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Boxes className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {productId.replaceAll("_", " ")}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          {capabilities.map((capability) => (
            <div key={capability} className="rounded-xl border border-border bg-white border-[var(--iw-border)] p-4">
              <CheckCircle2 className="mb-3 h-4 w-4 text-primary" />
              <p className="text-sm font-medium">{capability}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Available in this Workbench projection.
              </p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-transparent p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-primary">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Silent Twin</span>
              </div>
              <h2 className="text-lg font-semibold">Context is ready when you need it</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Recommendations surface only when the Workbench has material evidence.
              </p>
            </div>
            <ArrowRight className="mt-1 h-5 w-5 text-muted-foreground" />
          </div>
        </section>
      </div>
    </div>
  );
}
