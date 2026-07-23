"use client";

import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { domainRegistry } from "@/components/l1/domains/domain-view-registry";

export function DomainSwitcherGrid() {
  const domains = Object.values(domainRegistry);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <header className="mb-10">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Layers className="w-4 h-4" />
            <span className="text-sm font-medium">Adaptive Workbench</span>
          </div>
          <h1 className="text-2xl font-semibold text-balance">Domain Workspaces</h1>
          <p className="text-muted-foreground mt-2 leading-relaxed max-w-2xl text-pretty">
            Every domain is an independent projection of the same Spine source of truth. Pick a
            workspace to enter its dedicated views, dashboards, and capabilities.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {domains.map((d) => (
            <Link
              key={d.id}
              href={`/domains/${d.id}`}
              className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br ${d.gradient} text-primary-foreground text-sm font-semibold`}
                >
                  {d.shortLabel.slice(0, 2).toUpperCase()}
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </div>
              <div>
                <h2 className="font-medium">{d.label}</h2>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  {d.description}
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                {d.views.length} {d.views.length === 1 ? "view" : "views"} · spine:{" "}
                {d.spineProjection}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
