"use client";

/**
 * Workbench Library Surface (S4)
 *
 * Universal Library housing reusable workbench layouts, domain templates,
 * UI component templates, and Canvas presets.
 * Filtered by AuthorizedWorkbenchContext:
 * - Regular users see templates relevant to their assigned domain.
 * - Founder / BizOps see all domain templates.
 */

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Library,
  LayoutTemplate,
  SlidersHorizontal,
  FileText,
  Users,
  Layers,
  ArrowRight,
  Sparkles,
  Check,
} from "lucide-react";
import type { AuthorizedWorkbenchContext } from "@spineworkspace/contracts";
import { ALL_CANONICAL_DOMAINS } from "../registry/role-domain-resolver";

export interface WorkbenchLibrarySurfaceProps {
  authorizedContext: AuthorizedWorkbenchContext;
  onApplyTemplate?: (templateId: string) => void;
  className?: string;
}

export function WorkbenchLibrarySurface({
  authorizedContext,
  onApplyTemplate,
  className,
}: WorkbenchLibrarySurfaceProps) {
  const [activeTab, setActiveTab] = useState<
    "domain_templates" | "canvas_templates" | "ui_components" | "my_workbenches"
  >("domain_templates");
  const [appliedTemplateId, setAppliedTemplateId] = useState<string | null>(null);

  const isAllDomains = authorizedContext.domainAccessMode === "all_domains";

  // Filter domain templates based on user's authorized domain(s)
  const availableDomains = ALL_CANONICAL_DOMAINS.filter((domain) => {
    if (isAllDomains) return true;
    return authorizedContext.allowedDomainIds.includes(domain.id);
  });

  const handleApply = (id: string) => {
    setAppliedTemplateId(id);
    onApplyTemplate?.(id);
    setTimeout(() => setAppliedTemplateId(null), 2500);
  };

  return (
    <div
      className={cn("flex flex-col space-y-6 p-6 max-w-7xl mx-auto w-full", className)}
      data-testid="workbench-library-surface"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Workbench & Canvas Library
            </h2>
            <Badge variant="outline" className="text-xs font-mono">
              S4 Library
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pre-configured domain operating layouts, Canvas templates, and governed UI components.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 rounded-xl border border-border bg-muted/40 p-1">
          <Button
            size="sm"
            variant={activeTab === "domain_templates" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium",
              activeTab === "domain_templates" && "bg-background shadow-xs text-foreground font-semibold"
            )}
            onClick={() => setActiveTab("domain_templates")}
          >
            Domain Templates
          </Button>

          <Button
            size="sm"
            variant={activeTab === "canvas_templates" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium",
              activeTab === "canvas_templates" && "bg-background shadow-xs text-foreground font-semibold"
            )}
            onClick={() => setActiveTab("canvas_templates")}
          >
            Canvas Presets
          </Button>

          <Button
            size="sm"
            variant={activeTab === "ui_components" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium",
              activeTab === "ui_components" && "bg-background shadow-xs text-foreground font-semibold"
            )}
            onClick={() => setActiveTab("ui_components")}
          >
            UI Components
          </Button>

          <Button
            size="sm"
            variant={activeTab === "my_workbenches" ? "secondary" : "ghost"}
            className={cn(
              "h-7 px-3 text-xs font-medium",
              activeTab === "my_workbenches" && "bg-background shadow-xs text-foreground font-semibold"
            )}
            onClick={() => setActiveTab("my_workbenches")}
          >
            My Saved Layouts
          </Button>
        </div>
      </div>

      {/* ── Tab 1: Domain Templates (Role-Filtered) ── */}
      {activeTab === "domain_templates" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Showing {availableDomains.length} authorized templates for {authorizedContext.principalId}
            </span>
            {!isAllDomains && (
              <Badge variant="outline" className="text-[10px]">
                Filtered by single assigned domain
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableDomains.map((dom) => (
              <Card
                key={dom.id}
                className="border border-border/80 bg-card/60 rounded-xl overflow-hidden shadow-xs hover:border-indigo-500/30 transition-all"
              >
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs font-medium">
                      {dom.department}
                    </Badge>
                    <span className="text-[11px] font-mono text-muted-foreground">{dom.id}</span>
                  </div>

                  <div>
                    <h3 className="font-bold text-base text-foreground">{dom.label} Operating Shell</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Full operational workbench pre-wired with Neon department entities, KPIs, and signal subscriptions.
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-border/50">
                    <span className="text-[11px] text-muted-foreground">Governed Spine Projection</span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => handleApply(dom.id)}
                    >
                      {appliedTemplateId === dom.id ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                          <Check className="h-3 w-3" /> Applied
                        </span>
                      ) : (
                        <span>Load Layout</span>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ── Tab 2: Canvas Presets ── */}
      {activeTab === "canvas_templates" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              id: "preset-account-360",
              title: "Account Success 360",
              desc: "Comprehensive account document featuring ARR metric, health status, renewal timeline, and Twin action cards.",
              blocks: 8,
            },
            {
              id: "preset-revenue-room",
              title: "Revenue & Deal Room",
              desc: "Deal pipeline projection with quarterly forecast comparison, risk register, and approval gateways.",
              blocks: 6,
            },
            {
              id: "preset-incident-room",
              title: "Engineering Incident Room",
              desc: "Incident triage workbench with sprint status, live error telemetry, and rollback controls.",
              blocks: 7,
            },
            {
              id: "preset-blank",
              title: "Blank Collaborative Canvas",
              desc: "Clean document workspace ready for bespoke blocks and authorized business views.",
              blocks: 1,
            },
          ].map((preset) => (
            <Card key={preset.id} className="border border-border/80 bg-card/60 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="secondary" className="text-xs">
                  {preset.blocks} Blocks
                </Badge>
                <span className="text-xs text-muted-foreground">Canvas Preset</span>
              </div>
              <h3 className="font-bold text-base">{preset.title}</h3>
              <p className="text-xs text-muted-foreground">{preset.desc}</p>
              <div className="pt-2 border-t border-border/50 flex justify-end">
                <Button size="sm" className="h-7 text-xs" onClick={() => handleApply(preset.id)}>
                  {appliedTemplateId === preset.id ? "Applied!" : "Use Preset"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ── Tab 3: UI Components ── */}
      {activeTab === "ui_components" && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Governed modular blocks available in the Canvas Studio drawer.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              "KPI Metric Card",
              "Live Table Projection",
              "Action Ledger",
              "Spine Twin Counterpart Session",
              "Signal Alert Banner",
              "Document Reader",
              "Approval Gateway",
              "Entity Relationship Card",
            ].map((comp) => (
              <div
                key={comp}
                className="p-3.5 rounded-xl border border-border/70 bg-card/40 text-xs font-semibold flex items-center justify-between"
              >
                <span>{comp}</span>
                <Badge variant="outline" className="text-[10px]">
                  Ready
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Tab 4: My Saved Layouts ── */}
      {activeTab === "my_workbenches" && (
        <div className="p-12 text-center border border-dashed rounded-xl bg-muted/10 space-y-2">
          <LayoutTemplate className="h-8 w-8 mx-auto text-muted-foreground" />
          <h4 className="font-semibold text-sm">Personal Saved Workbenches</h4>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            Layout customizations, favorite entity tables, and custom Canvas workspaces saved to your profile.
          </p>
        </div>
      )}
    </div>
  );
}
