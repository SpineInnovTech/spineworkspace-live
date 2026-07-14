"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, BookOpen, FileText } from "lucide-react";
import { PersonalView } from "@/components/workbench/views/personal-view";
import { AnimatedContentRouter } from "@/components/l1/workspace/animated-content-router";
import { WorkbenchIntelligenceSlot } from "@/components/l1/workbench/twin-placement";
import { moduleOwnsIntelligencePlacement } from "@/components/l1/workbench/workbench-intelligence-slots";
import { cn } from "@/lib/utils";
import type { Domain } from "@/components/l1/workspace/workspace-config";
import type { ModuleData } from "@/components/l1/workspace/data-density-scorer";

type PersonalTab = "workspace" | "memory";

interface PersonalShellProps {
  moduleId?: string;
  modulePath?: string;
  domain?: Domain;
  dataContext?: ModuleData;
  userRole?: string;
  /** Config-compiled browser component bindings for this workspace view. */
  activatedModules?: Array<{ id: string; path: string }>;
  fullLayers?: boolean;
}

const SHELL_MODULES = new Set(["dashboard", "home", "hub-home", "hub-today", "today", "profile"]);

export function PersonalShell({
  moduleId = "dashboard",
  modulePath,
  domain = "PERSONAL",
  dataContext,
  userRole,
  activatedModules,
  fullLayers = false,
}: PersonalShellProps) {
  const [activeTab, setActiveTab] = useState<PersonalTab>("workspace");

  useEffect(() => {
    setActiveTab("workspace");
  }, [moduleId]);

  const isShellModule = SHELL_MODULES.has(moduleId);
  const showShellNavigation = isShellModule;
  const intelligenceContext = {
    // Keep the exact personal route as the context boundary. Rebuilding the
    // path from an id loses nested/deep route information.
    route: modulePath?.split("?")[0] || `/personal/${moduleId}`,
    viewId: moduleId,
    domain,
  };

  return (
    <div className="relative h-full overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(circle at 88% -8%, rgba(184, 148, 63, 0.13), transparent 28%), radial-gradient(circle at 8% 0%, rgba(26, 58, 42, 0.07), transparent 25%)",
        }}
      />
      <div className="relative z-10 flex h-full flex-col">
        {showShellNavigation && (
          <div className="flex items-center gap-1.5 px-4 pb-2 pt-3 sm:px-6 sm:pt-4">
            <TabButton
              active={activeTab === "workspace"}
              onClick={() => setActiveTab("workspace")}
              icon={<CheckCircle className="w-3.5 h-3.5" />}
              label="Workspace"
            />
            <TabButton
              active={activeTab === "memory"}
              onClick={() => setActiveTab("memory")}
              icon={<BookOpen className="w-3.5 h-3.5" />}
              label="Memory Base"
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div
            className={
              isShellModule
                ? "h-full px-4 pb-5 sm:px-6 sm:pb-6"
                : "mx-auto min-h-full w-full max-w-[var(--wb-max-width)] px-3 pb-6 pt-3 sm:px-5 sm:pt-5 lg:px-7"
            }
          >
            {activeTab === "workspace" && !moduleOwnsIntelligencePlacement(intelligenceContext) && (
              <WorkbenchIntelligenceSlot
                context={intelligenceContext}
                maxItems={1}
                className="mx-auto mb-4 w-full max-w-3xl pt-3 sm:pt-4"
              />
            )}
            <AnimatePresence mode="wait">
              {activeTab === "workspace" && (
                <motion.div
                  key="workspace"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  {isShellModule ? (
                    <PersonalView />
                  ) : (
                    <AnimatedContentRouter
                      domain={domain}
                      moduleId={moduleId}
                      modulePath={modulePath}
                      dataContext={dataContext}
                      userRole={userRole}
                      activatedModules={activatedModules}
                      fullLayers={fullLayers}
                    />
                  )}
                </motion.div>
              )}
              {activeTab === "memory" && (
                <motion.div
                  key="memory"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="pt-2"
                >
                  <PersonalMemoryBase />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition-all",
        active
          ? "bg-primary text-primary-foreground shadow-sm"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

// ─── Personal Memory Base ───────────────────────────────────────────────────

function PersonalMemoryBase() {
  const [content, setContent] = useState(
    `# Personal Knowledge Space

Start writing your thoughts, notes, and ideas here. This is your private markdown-first memory base.

## Today's Focus
- [ ] Review account health signals
- [ ] Draft Q3 strategy notes
- [ ] Follow up with team

## Quick Notes
Write freely. Everything here is scoped to you and never shared unless you explicitly choose to.`
  );

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl border border-[#ebe5d8] shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-[#ebe5d8] flex items-center justify-between bg-[#f4f0e8]">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#2d5a3d]" />
          <span className="text-[13px] font-semibold text-[#0e1410]">Personal Memory Base</span>
        </div>
        <span className="text-[10px] text-[#8a8580] uppercase tracking-wider font-bold">
          Markdown
        </span>
      </div>
      <div className="flex h-[calc(100vh-240px)]">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 p-6 text-[14px] leading-relaxed font-mono text-[#0e1410] bg-white resize-none outline-none"
          spellCheck={false}
        />
      </div>
    </div>
  );
}
