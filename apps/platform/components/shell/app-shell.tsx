"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";

/**
 * Platform shell.
 *
 * Twin is deliberately absent here. It is the contextual intelligence capability
 * of the Workbench — embedded at the point of work, silent by default — not a
 * persistent panel, dock, rail, or navigation destination. A `TwinPanel` used to
 * render beside `main` with `useState(true)`, so it occupied permanent screen
 * space and was open before the user asked for anything.
 *
 * Twin capability belongs inline on the objects it explains: an explanation on a
 * signal, a summary in an entity view, a prepared draft on a task, an approval
 * card where authorization is needed.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar discovery={null} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          discovery={null}
          onMenuClick={() => setSidebarOpen((v) => !v)}
          scrolled={scrolled}
        />
        <div className="flex min-h-0 flex-1 pt-14">
          <main
            className="min-w-0 flex-1 overflow-y-auto"
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
