"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { TwinPanel } from "./twin-panel";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [twinOpen, setTwinOpen] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar discovery={null} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          discovery={null}
          onMenuClick={() => setSidebarOpen((v) => !v)}
          onTwinClick={() => setTwinOpen((v) => !v)}
          scrolled={scrolled}
        />
        <div className="flex min-h-0 flex-1 pt-14">
          <main
            className="min-w-0 flex-1 overflow-y-auto"
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
          >
            {children}
          </main>
          {twinOpen && <TwinPanel discovery={null} />}
        </div>
      </div>
    </div>
  );
}
