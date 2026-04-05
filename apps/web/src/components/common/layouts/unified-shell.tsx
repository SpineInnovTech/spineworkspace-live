"use client";

/**
 * Unified Shell — CTX-aware sidebar + TopBar + Intelligence overlay
 *
 * Replaces the fragmented shell system (3 competing shells) with a single
 * unified shell that matches the Figma Design architecture:
 * - CTX switcher in sidebar
 * - Breadcrumbs + RBAC badge + Dark mode toggle in top bar
 * - Notification center
 * - Intelligence overlay (⌘J)
 * - Command palette (⌘K)
 */

import { useState, useEffect, type ReactNode } from "react";
import { useLocation } from "react-router";
import { CTXSidebar } from "@/components/common/layouts/ctx-sidebar";
import { TopBar } from "@/components/common/layouts/top-bar";
import { IntelligenceOverlay } from "@/components/l2/intelligence/intelligence-overlay";
import { IntelligenceDrawer } from "@/components/l2/intelligence/intelligence-drawer";
import { useCTX } from "@/contexts/ctx-context";
import type { ViewContext } from "@/types/ctx";

interface UnifiedShellProps {
  children: ReactNode;
}

export function UnifiedShell({ children }: UnifiedShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [intelligenceOpen, setIntelligenceOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { activeCtx } = useCTX();
  const location = useLocation();
  const pathname = location.pathname;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "j") {
        e.preventDefault();
        setIntelligenceOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="h-screen w-screen flex overflow-hidden font-sans bg-background text-foreground">
      <CTXSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onOpenIntelligence={() => setIntelligenceOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <TopBar
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>

      {/* Intelligence Layer (L2) */}
      <IntelligenceOverlay
        isOpen={intelligenceOpen && !drawerOpen}
        onClose={() => setIntelligenceOpen(false)}
        activeCtx={activeCtx as any}
      />
      <IntelligenceDrawer
        isOpen={drawerOpen}
        activeModule={pathname}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
