"use client";

import { useEffect, useState } from "react";
import { AuthorizedSidebar } from "@/components/platform/authorized-sidebar";
import { PlatformHeader } from "@/components/platform/platform-header";
import { useDiscovery, type DiscoveryScope } from "@/lib/hooks/use-discovery";

export function AppShell({ children, scope }: { children: React.ReactNode; scope: DiscoveryScope }) {
  const { discovery, state } = useDiscovery(scope);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
    document.getElementById("platform-navigation-toggle")?.focus();
  };

  useEffect(() => {
    if (!sidebarOpen) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSidebar();
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [sidebarOpen]);

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-foreground/30 md:hidden"
          aria-label="Dismiss navigation"
          onClick={closeSidebar}
        />
      ) : null}
      <AuthorizedSidebar
        discovery={discovery}
        discoveryState={state}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <PlatformHeader
          discovery={discovery}
          onMenuClick={() => setSidebarOpen((open) => !open)}
          navigationOpen={sidebarOpen}
          scrolled={scrolled}
        />
        <main
          className="min-h-0 flex-1 overflow-y-auto bg-background pt-14"
          onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
