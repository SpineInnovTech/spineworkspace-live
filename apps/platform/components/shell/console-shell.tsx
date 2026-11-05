"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Banner } from "@spineworkspace/design-system";
import type { NavGroup } from "@/lib/navigation-catalog";
import { ConsoleSidebar } from "./console-sidebar";
import { ConsoleHeader } from "./console-header";
import { TwinRail } from "./twin-rail";

/** Serialisable facts about the viewer, resolved on the server. */
export interface ViewerFacts {
  userId: string;
  tenantId: string;
  profile: string;
  platformOwner: boolean;
  environment: "development" | "production";
  via: "session" | "preview-default";
}

export function ConsoleShell({
  viewer,
  groups,
  controlGroup,
  surface,
  children,
}: {
  viewer: ViewerFacts;
  groups: NavGroup[];
  /** Present only when the server resolved a platform owner. */
  controlGroup: NavGroup | null;
  surface: "console" | "control";
  children: ReactNode;
}) {
  const [twinOpen, setTwinOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const closeSidebar = () => {
    setSidebarOpen(false);
    document.getElementById("console-navigation-toggle")?.focus();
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
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
          aria-label="Dismiss navigation"
          onClick={closeSidebar}
        />
      ) : null}

      <ConsoleSidebar
        viewer={viewer}
        groups={groups}
        controlGroup={controlGroup}
        surface={surface}
        isOpen={sidebarOpen}
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed((v) => !v)}
        onClose={closeSidebar}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ConsoleHeader
          viewer={viewer}
          groups={groups}
          controlGroup={controlGroup}
          surface={surface}
          navigationOpen={sidebarOpen}
          twinOpen={twinOpen}
          onMenuClick={() => setSidebarOpen((v) => !v)}
          onTwinClick={() => setTwinOpen((v) => !v)}
        />

        {viewer.via === "preview-default" ? (
          <div className="border-b border-border bg-muted/40 px-4 py-1.5">
            <p className="text-[11px] leading-4 text-muted-foreground">
              <span className="font-medium text-foreground">Preview identity.</span> No session
              cookie was presented; this non-production runtime resolved a labelled preview
              viewer (<span className="font-mono">{viewer.userId}</span> ·{" "}
              <span className="font-mono">{viewer.tenantId}</span>). Production requires a
              One Access session.
            </p>
          </div>
        ) : null}

        <div className="flex min-h-0 flex-1">
          <main id="console-main" className="min-w-0 flex-1 overflow-y-auto">
            {children}
          </main>
          {twinOpen ? <TwinRail viewer={viewer} onClose={() => setTwinOpen(false)} /> : null}
        </div>
      </div>
    </div>
  );
}

export function ControlBoundaryNotice() {
  return (
    <Banner variant="policy" title="Platform Control Board" className="mx-4 mt-4 lg:mx-6">
      Operator boundary. This surface is authorized server-side for a platform-owner
      principal and grants no access to customer business data.
    </Banner>
  );
}
