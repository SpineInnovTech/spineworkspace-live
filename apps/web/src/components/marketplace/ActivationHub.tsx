/**
 * Enterprise Integration Activation Hub
 * Outcome-led discovery: Solution Packs, Departments & Functions, Applications
 * Continuity Rail: Connect → Discover → Map → Memory → Entity360 → Twin → Sync → Active
 *
 * Wraps the existing IntegrationsHub with department/pack context and continuity intelligence.
 * Preserves all gateway/Nango contracts; adds UI layer only.
 */

import React, { useState, useMemo } from "react";
import {
  ChevronRight,
  Users,
  Briefcase,
  BarChart3,
  Megaphone,
  Code2,
  Wallet,
  Headphones,
  UserCog,
  Wrench,
  Layers,
  TrendingUp,
  Zap,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { ActivationMode } from "@/lib/marketplace/activation-types";
import { SOLUTION_PACKS, DEPARTMENTS, CONTINUITY_RAIL } from "@/lib/marketplace/activation-types";
import { IntegrationsHub } from "@/components/connectivity/integrations-hub";

type DepartmentCode = keyof typeof DEPARTMENTS;

const DEPARTMENT_ICONS: Record<DepartmentCode, typeof Users> = {
  cs: Users,
  sales: Briefcase,
  revops: BarChart3,
};

/**
 * ActivationHub — Outcome-led discovery shell for enterprise integration
 */
export function ActivationHub() {
  const [mode, setMode] = useState<ActivationMode>("packs");
  const [selectedDept, setSelectedDept] = useState<DepartmentCode>("cs");
  const [showContinuityRail, setShowContinuityRail] = useState(false);

  const deptCodes: DepartmentCode[] = Object.keys(DEPARTMENTS) as DepartmentCode[];
  const selectedDeptData = DEPARTMENTS[selectedDept];

  return (
    <div className="activation-hub w-full min-h-screen flex flex-col" style={{ background: "var(--iw-paper)" }}>
      {/* Context Header */}
      <div className="border-b border-iw-rule-light px-6 py-4 sticky top-0 z-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-iw-forest">Integration Activation Hub</h1>
              <p className="text-sm text-iw-text-secondary mt-1">
                Activate continuity across your organization. Connect, discover, and normalize data
                from all tools.
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <Tabs value={mode} onValueChange={(v) => setMode(v as ActivationMode)} className="w-full">
            <TabsList className="bg-transparent border-b border-iw-rule p-0 h-auto rounded-none">
              <TabsTrigger
                value="packs"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-iw-gold data-[state=active]:bg-transparent px-4 py-2"
              >
                Solution Packs
              </TabsTrigger>
              <TabsTrigger
                value="departments"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-iw-gold data-[state=active]:bg-transparent px-4 py-2"
              >
                Departments & Functions
              </TabsTrigger>
              <TabsTrigger
                value="applications"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-iw-gold data-[state=active]:bg-transparent px-4 py-2"
              >
                All Applications
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {mode === "packs" && <SolutionPacksView selectedDept={selectedDept} onSelectDept={setSelectedDept} deptCodes={deptCodes} />}
          {mode === "departments" && <DepartmentsView deptCodes={deptCodes} onSelectDept={setSelectedDept} />}
          {mode === "applications" && <ApplicationsView />}
        </div>
      </div>

      {/* Continuity Rail Modal (expandable) */}
      {showContinuityRail && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-iw-rule max-h-[40vh] overflow-y-auto p-6 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-iw-forest">Continuity Pipeline</h3>
            <button
              onClick={() => setShowContinuityRail(false)}
              className="text-iw-text-secondary hover:text-iw-forest transition"
            >
              ✕
            </button>
          </div>
          <ContinuityRailView />
        </div>
      )}
    </div>
  );
}

/**
 * Solution Packs View — Outcome-led discovery
 */
function SolutionPacksView({
  selectedDept,
  onSelectDept,
  deptCodes,
}: {
  selectedDept: DepartmentCode;
  onSelectDept: (code: DepartmentCode) => void;
  deptCodes: DepartmentCode[];
}) {
  const selectedDeptData = DEPARTMENTS[selectedDept];
  const deptPacks = selectedDeptData?.packs || [];

  return (
    <div className="space-y-6">
      {/* Department Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {deptCodes.map((code) => {
          const dept = DEPARTMENTS[code];
          const Icon = DEPARTMENT_ICONS[code];
          const isSelected = code === selectedDept;

          return (
            <button
              key={code}
              onClick={() => onSelectDept(code)}
              className={`p-4 rounded-lg border-2 transition text-left ${
                isSelected
                  ? "border-iw-gold bg-iw-gold/5"
                  : "border-iw-rule hover:border-iw-gold/50 bg-white"
              }`}
            >
              <div className="flex items-start gap-3">
                <Icon className={`w-5 h-5 flex-shrink-0 ${isSelected ? "text-iw-gold" : "text-iw-forest"}`} />
                <div>
                  <div className="font-bold text-iw-forest text-sm">{dept.name}</div>
                  <div className="text-xs text-iw-text-tertiary mt-0.5">{dept.activeConnectors} active</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Department Packs */}
      <div className="space-y-4">
        {deptPacks.map((pack) => (
          <PackCard key={pack.id} pack={pack} />
        ))}
      </div>

      {/* Fallback to IntegrationsHub for app search */}
      <div className="mt-8 pt-8 border-t border-iw-rule">
        <h3 className="text-lg font-bold text-iw-forest mb-4">Manage All Connectors</h3>
        <IntegrationsHub />
      </div>
    </div>
  );
}

/**
 * Pack Card — Show outcome, entities, and readiness
 */
function PackCard({ pack }: { pack: (typeof SOLUTION_PACKS)[keyof typeof SOLUTION_PACKS] }) {
  const readinessColor =
    pack.readinessScore >= 80
      ? "text-iw-forest-bright"
      : pack.readinessScore >= 60
        ? "text-iw-gold"
        : "text-iw-red";

  return (
    <Card className="border border-iw-rule hover:shadow-md transition overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-iw-forest/5 to-iw-gold/5 pb-3">
        <div className="flex items-start justify-between">
          <div>
            {pack.featured && (
              <Badge className="mb-2 bg-iw-gold text-iw-ink hover:bg-iw-gold">Featured</Badge>
            )}
            <CardTitle className="text-lg text-iw-forest">{pack.name}</CardTitle>
            <p className="text-sm text-iw-text-secondary mt-1">{pack.outcome}</p>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${readinessColor}`}>{pack.readinessScore}%</div>
            <div className="text-xs text-iw-text-tertiary">Ready</div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        {/* Entities */}
        <div>
          <div className="text-xs font-bold text-iw-text-secondary mb-2">Discovered Entities</div>
          <div className="flex flex-wrap gap-2">
            {pack.discoveredEntities.map((entity) => (
              <Badge key={entity} variant="outline" className="text-xs">
                {entity}
              </Badge>
            ))}
          </div>
        </div>

        {/* Capabilities */}
        <div>
          <div className="text-xs font-bold text-iw-text-secondary mb-2">Unlocked Capabilities</div>
          <ul className="space-y-1">
            {pack.unlockedCapabilities.map((cap) => (
              <li key={cap} className="text-sm text-iw-text-secondary flex items-center gap-2">
                <Zap className="w-3 h-3 text-iw-gold flex-shrink-0" />
                {cap}
              </li>
            ))}
          </ul>
        </div>

        {/* Status Badge */}
        <div className="flex items-center justify-between pt-2 border-t border-iw-rule-light">
          <Badge
            variant={
              pack.activationStatus === "active"
                ? "default"
                : pack.activationStatus === "in_progress"
                  ? "secondary"
                  : "outline"
            }
            className={
              pack.activationStatus === "active"
                ? "bg-iw-forest-bright"
                : pack.activationStatus === "in_progress"
                  ? "bg-iw-gold text-iw-ink"
                  : ""
            }
          >
            {pack.activationStatus === "active"
              ? "Active"
              : pack.activationStatus === "in_progress"
                ? "In Progress"
                : "Ready"}
          </Badge>
          <Button variant="ghost" size="sm" className="text-iw-forest hover:bg-iw-forest/5">
            View Details <ChevronRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Departments View — Enterprise taxonomy
 */
function DepartmentsView({
  deptCodes,
  onSelectDept,
}: {
  deptCodes: DepartmentCode[];
  onSelectDept: (code: DepartmentCode) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {deptCodes.map((code) => {
        const dept = DEPARTMENTS[code];
        const Icon = DEPARTMENT_ICONS[code];

        return (
          <Card key={code} className="cursor-pointer hover:shadow-md transition">
            <CardContent className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <Icon className="w-6 h-6 text-iw-forest flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-bold text-iw-forest">{dept.name}</h3>
                  <p className="text-sm text-iw-text-secondary">{dept.tagline}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-iw-text-secondary">Readiness</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-1.5 bg-iw-rule-light rounded-full overflow-hidden">
                      <div
                        className="h-full bg-iw-forest transition"
                        style={{ width: `${dept.readiness}%` }}
                      />
                    </div>
                    <span className="font-bold text-iw-forest w-12 text-right">{dept.readiness}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-iw-text-secondary">
                    {dept.activeConnectors} of {dept.totalConnectors} connected
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onSelectDept(code)}
                    className="text-iw-gold hover:bg-iw-gold/5"
                  >
                    View Packs
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

/**
 * Applications View — Direct connector search
 */
function ApplicationsView() {
  return (
    <div>
      <h2 className="text-lg font-bold text-iw-forest mb-4">All Connectors & Applications</h2>
      <IntegrationsHub />
    </div>
  );
}

/**
 * Continuity Rail View — Stage progression visualization
 */
function ContinuityRailView() {
  const stages = Object.entries(CONTINUITY_RAIL);

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-4">
      {stages.map(([_, stage], idx) => (
        <React.Fragment key={stage.stage}>
          <div className="flex flex-col items-center gap-2 min-w-fit">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                stage.status === "complete"
                  ? "bg-iw-forest-bright"
                  : stage.status === "in_progress"
                    ? "bg-iw-gold"
                    : "bg-iw-rule"
              }`}
            >
              {idx + 1}
            </div>
            <div className="text-center">
              <div className="text-xs font-bold text-iw-forest">{stage.label}</div>
              <div className="text-xs text-iw-text-tertiary max-w-24">{stage.description}</div>
            </div>
          </div>

          {idx < stages.length - 1 && (
            <div
              className={`w-8 h-0.5 flex-shrink-0 ${
                stage.status === "complete" ? "bg-iw-forest-bright" : "bg-iw-rule"
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
