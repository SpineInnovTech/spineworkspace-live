"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Briefcase, Building2, Shield } from "lucide-react";
import { DepartmentWorkbench } from "@/components/workbench/department-workbench";
import { OrgView } from "@/components/workbench/views/org-view";
import { GovernancePanel } from "@/components/workbench/primitives";
import { AnimatedContentRouter } from "@/components/l1/workspace/animated-content-router";
import { WorkbenchIntelligenceSlot } from "@/components/l1/workbench/twin-placement";
import { moduleOwnsIntelligencePlacement } from "@/components/l1/workbench/workbench-intelligence-slots";
import { useGovernanceQueue } from "@/hooks/use-governance-queue";
import { cn } from "@/lib/utils";
import type { DepartmentWorkbenchMetric } from "@/components/workbench/department-workbench";
import type { Domain } from "@/components/l1/workspace/workspace-config";
import type { ModuleData } from "@/components/l1/workspace/data-density-scorer";

type WorkTab = "workbench" | "org" | "governance";

interface WorkShellProps {
  department: string;
  title: string;
  entityTypes: string[];
  metrics: DepartmentWorkbenchMetric[];
  icon?: React.ReactNode;
  moduleId?: string;
  modulePath?: string;
  domain?: Domain;
  dataContext?: ModuleData;
  userRole?: string;
  /** Config-compiled browser component bindings for this workspace view. */
  activatedModules?: Array<{ id: string; path: string }>;
  /** false for customers: only Twin + Memory + Governance(insights). true for internal Customer Zero full showcase (includes L5/L6) */
  fullLayers?: boolean;
}

const SHELL_MODULES = new Set(["dashboard", "workbench", "home", "today"]);

export function WorkShell({
  department,
  title,
  entityTypes,
  metrics,
  icon,
  moduleId = "dashboard",
  modulePath,
  domain = "BIZOPS",
  dataContext,
  userRole,
  activatedModules,
  fullLayers = false,
}: WorkShellProps) {
  const [activeTab, setActiveTab] = useState<WorkTab>("workbench");
  const { items: governanceItems, approve, reject } = useGovernanceQueue();

  useEffect(() => {
    setActiveTab("workbench");
  }, [moduleId]);

  const isShellModule = SHELL_MODULES.has(moduleId);
  // Routed categories already have meaningful navigation in the workspace shell.
  // Keep the secondary workbench modes for the home canvas only, not every page.
  const showShellNavigation = isShellModule;
  const intelligenceContext = {
    // Preserve the canonical, activated route rather than reconstructing it
    // from a view id. Nested/deep routes are meaningful context boundaries.
    route: modulePath?.split("?")[0] || `/work/${moduleId}`,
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
        {/* Keep workspace modes on the home canvas only; direct category routes stay focused. */}
        {showShellNavigation && (
          <div className="flex items-center gap-1.5 px-4 pb-2 pt-3 sm:px-6 sm:pt-4">
            <TabButton
              active={activeTab === "workbench"}
              onClick={() => setActiveTab("workbench")}
              icon={<Briefcase className="w-3.5 h-3.5" />}
              label="Workbench"
            />
            <TabButton
              active={activeTab === "org"}
              onClick={() => setActiveTab("org")}
              icon={<Building2 className="w-3.5 h-3.5" />}
              label="Shared context"
            />
            <TabButton
              active={activeTab === "governance"}
              onClick={() => setActiveTab("governance")}
              icon={<Shield className="w-3.5 h-3.5" />}
              label="Governance"
            />
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div
            className={
              isShellModule
                ? "h-full"
                : "mx-auto min-h-full w-full max-w-[var(--wb-max-width)] px-3 pb-6 pt-3 sm:px-5 sm:pt-5 lg:px-7"
            }
          >
            {activeTab === "workbench" && !moduleOwnsIntelligencePlacement(intelligenceContext) && (
              <WorkbenchIntelligenceSlot
                context={intelligenceContext}
                maxItems={1}
                className={cn(
                  "mx-auto mb-4 w-full max-w-3xl",
                  isShellModule && "px-3 pt-3 sm:px-5 sm:pt-4 lg:px-7"
                )}
              />
            )}
            <AnimatePresence mode="wait">
              {activeTab === "workbench" && (
                <motion.div
                  key="workbench"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="h-full"
                >
                  {isShellModule ? (
                    <DepartmentWorkbench
                      department={department}
                      title={title}
                      entityTypes={entityTypes}
                      metrics={metrics}
                      icon={icon}
                    />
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
              {activeTab === "org" && (
                <motion.div
                  key="org"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <OrgView />
                </motion.div>
              )}
              {activeTab === "governance" && (
                <motion.div
                  key="governance"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="p-6"
                >
                  <div className="mx-auto max-w-4xl space-y-6">
                    <h2 className="text-lg font-semibold text-foreground">Governance Workbench</h2>
                    <GovernancePanel
                      items={governanceItems}
                      onApprove={(id) => approve({ id })}
                      onReject={(id) => reject({ id, reason: "Rejected from Workbench" })}
                      onEdit={() => {}}
                      onDefer={() => {}}
                    />
                  </div>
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
