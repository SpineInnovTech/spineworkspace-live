"use client"

import { useState } from "react";
import { PlatformNav } from "@/components/platform/PlatformNav";
import { cn } from "@/lib/utils";
import { Bell, PanelRightClose, PanelRightOpen } from "lucide-react";

interface PlatformShellProps {
  activeSurface?: string;
  title?: string;
  description?: string;
  status?: string;
  primaryAction?: React.ReactNode;
  kpiStrip?: React.ReactNode;
  children: React.ReactNode;
  inspector?: React.ReactNode;
  timeline?: React.ReactNode;
}

export function PlatformShell({
  activeSurface,
  title,
  description,
  status,
  primaryAction,
  kpiStrip,
  children,
  inspector,
  timeline,
}: PlatformShellProps) {
  const [inspectorOpen, setInspectorOpen] = useState(false);
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f4f1ea] text-[#111816]">
      <PlatformNav activeId={activeSurface} />

      <div className="flex flex-1 min-w-0">
        <main className="flex flex-1 min-w-0 flex-col">
          <header className="border-b border-border/60 bg-[#f4f1ea]/95 px-6 py-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
                  {status ? (
                    <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      {status}
                    </span>
                  ) : null}
                </div>
                {description ? <p className="text-sm text-black/65">{description}</p> : null}
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-xl border border-black/15 bg-white px-3 py-2 text-sm text-black/85 hover:border-black/25"
                >
                  <Bell className="h-4 w-4" />
                  <span className="hidden sm:inline">Notifications</span>
                </button>
                {primaryAction}
              </div>
            </div>
          </header>

          {kpiStrip ? (
            <section className="border-b border-border/60 bg-[#f4f1ea] px-6 py-4">
              <div className="flex flex-wrap gap-3">{kpiStrip}</div>
            </section>
          ) : null}

          <section className="flex-1 overflow-auto bg-[#f4f1ea]">
            <div className="grid min-h-full grid-cols-1 lg:grid-cols-[1fr,340px]">
              <div className="min-w-0 border-r border-border/60 bg-[#fdfcf9] p-6">{children}</div>
              {inspector ? (
                <aside className="hidden border-t border-border/60 bg-[#f4f1ea] p-5 lg:block">
                  {inspector}
                </aside>
              ) : null}
            </div>
          </section>

          {timeline ? (
            <section className="border-t border-border/60 bg-[#f4f1ea]">
              <div className="px-6 py-4">
                <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-black/60">Activity & audit timeline</div>
                {timeline}
              </div>
            </section>
          ) : null}
        </main>

        {inspector ? (
          <div className="hidden border-l border-border/60 bg-[#f4f1ea] p-5 lg:block">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-sm font-semibold text-black/85">Inspector</div>
              <button
                type="button"
                onClick={() => setInspectorOpen((v) => !v)}
                className="text-black/55 hover:text-black"
              >
                {inspectorOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
              </button>
            </div>
            {inspectorOpen ? inspector : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
