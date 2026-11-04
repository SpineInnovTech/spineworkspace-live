"use client";
import { useEffect, useState } from "react";
import { AuthorizedSidebar } from "@/components/platform/authorized-sidebar";
import { PlatformHeader } from "@/components/platform/platform-header";
import { TwinPanel } from "./twin-panel";
import { useDiscovery } from "@/lib/hooks/use-discovery";
export function AppShell({ children }: { children: React.ReactNode }) {
  const { discovery, state } = useDiscovery();
  const [twinOpen, setTwinOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeSidebar = () => { setSidebarOpen(false); document.getElementById("platform-navigation-toggle")?.focus(); };
  useEffect(() => { if (!sidebarOpen) return; const dismiss = (event: KeyboardEvent) => { if (event.key === "Escape") closeSidebar(); }; document.addEventListener("keydown", dismiss); return () => document.removeEventListener("keydown", dismiss); }, [sidebarOpen]);
  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {sidebarOpen ? <button type="button" className="fixed inset-0 z-30 bg-black/30 md:hidden" aria-label="Dismiss navigation" onClick={closeSidebar} /> : null}
      <AuthorizedSidebar discovery={discovery} discoveryState={state} isOpen={sidebarOpen} onClose={closeSidebar} />
      <div className="flex min-w-0 flex-1 flex-col">
        <PlatformHeader discovery={discovery} onMenuClick={() => setSidebarOpen((v) => !v)} onTwinClick={() => setTwinOpen((v) => !v)} navigationOpen={sidebarOpen} twinOpen={twinOpen} scrolled={scrolled} />
        <div className="flex min-h-0 flex-1 pt-14">
          <main className="min-w-0 flex-1 overflow-y-auto bg-muted/20" onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}>{children}</main>
          {twinOpen ? <TwinPanel /> : null}
        </div>
      </div>
    </div>
  );
}
