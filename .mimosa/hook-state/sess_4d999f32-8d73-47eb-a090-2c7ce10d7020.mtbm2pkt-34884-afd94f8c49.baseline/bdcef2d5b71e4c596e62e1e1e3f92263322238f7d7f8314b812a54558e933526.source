"use client";

import React, { useState } from "react";
import {
  BarChart3,
  Check,
  Cloud,
  Code2,
  DollarSign,
  HeartHandshake,
  Megaphone,
  Plug,
  Users,
  Zap,
} from "lucide-react";
import type { DepartmentId, ToolBadge } from "@/components/iw/config/department-schema";
import { DEPT_MAP } from "@/components/iw/config/department-schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ConnectorsStepProps {
  department: DepartmentId;
  onComplete: (connectorIds: string[]) => void;
  onBack: () => void;
}

const TOOL_CATEGORY_ICON: Record<ToolBadge["category"], React.ReactNode> = {
  CRM: <Cloud className="size-4" />,
  Finance: <DollarSign className="size-4" />,
  Support: <HeartHandshake className="size-4" />,
  Productivity: <Plug className="size-4" />,
  Marketing: <Megaphone className="size-4" />,
  HR: <Users className="size-4" />,
  Dev: <Code2 className="size-4" />,
  Analytics: <BarChart3 className="size-4" />,
  Comms: <Zap className="size-4" />,
};

function connectorId(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function connectorDescription(tool: ToolBadge, workbenchLabel: string) {
  switch (tool.category) {
    case "CRM":
      return `Customer and account data for ${workbenchLabel.toLowerCase()}.`;
    case "Finance":
      return `Financial truth and operational controls for ${workbenchLabel.toLowerCase()}.`;
    case "Support":
      return `Queue and case signals routed into ${workbenchLabel.toLowerCase()}.`;
    case "Productivity":
      return `Documents, workflows, and narrative context connected to ${workbenchLabel.toLowerCase()}.`;
    case "Marketing":
      return `Demand, campaign, and partner-motion signals feeding ${workbenchLabel.toLowerCase()}.`;
    case "HR":
      return `People and org-change data surfaced into ${workbenchLabel.toLowerCase()}.`;
    case "Dev":
      return `Engineering and automation systems wired into ${workbenchLabel.toLowerCase()}.`;
    case "Analytics":
      return `Measurement, scoring, and anomaly signals for ${workbenchLabel.toLowerCase()}.`;
    case "Comms":
      return `Communication context and meeting activity for ${workbenchLabel.toLowerCase()}.`;
  }
}

export function ConnectorsStep({ department, onComplete, onBack }: ConnectorsStepProps) {
  const dept = DEPT_MAP[department];
  const connectors = dept.tools.map((tool) => ({
    id: connectorId(tool.name),
    ...tool,
    description: connectorDescription(tool, dept.workbenchLabel),
    icon: TOOL_CATEGORY_ICON[tool.category],
  }));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleConnector = (id: string) => {
    const nextSelected = new Set(selected);
    if (nextSelected.has(id)) {
      nextSelected.delete(id);
    } else {
      nextSelected.add(id);
    }
    setSelected(nextSelected);
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    onComplete(Array.from(selected));
    setIsSubmitting(false);
  };

  const groupedConnectors = connectors.reduce(
    (acc, connector) => {
      if (!acc[connector.category]) acc[connector.category] = [];
      acc[connector.category].push(connector);
      return acc;
    },
    {} as Record<string, typeof connectors>
  );

  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-semibold">Connect Your Tools</h2>
        <p className="text-muted-foreground">
          Select the sources that should feed the {dept.workbenchLabel}. Twin will project context
          from these systems into views, pages, and governed actions.
        </p>
      </div>

      <div className="grid gap-6">
        {Object.entries(groupedConnectors).map(([category, categoryConnectors]) => (
          <div key={category} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Zap className="size-4 text-amber-600" />
              <span className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {category}
              </span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {categoryConnectors.map((connector) => (
                <button
                  key={connector.id}
                  type="button"
                  onClick={() => toggleConnector(connector.id)}
                  className={`flex items-start gap-3 rounded-lg border p-3 text-left transition-colors ${
                    selected.has(connector.id)
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/40 hover:bg-secondary/40"
                  }`}
                >
                  <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-secondary">
                    {connector.icon}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{connector.name}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] uppercase tracking-wider ${
                          connector.status === "active"
                            ? "bg-primary/15 text-primary"
                            : connector.status === "connected"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-amber-500/15 text-amber-400"
                        }`}
                      >
                        {connector.status}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">{connector.description}</span>
                  </div>
                  <div
                    className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border transition-all ${
                      selected.has(connector.id) ? "border-primary bg-primary" : "border-border"
                    }`}
                  >
                    {selected.has(connector.id) ? (
                      <Check className="size-3 text-primary-foreground" />
                    ) : null}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {selected.size > 0 ? (
        <Card className="border-blue-200/50 bg-blue-50/50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-2">
              <Plug className="mt-0.5 size-4 text-blue-600" />
              <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-blue-900">
                  {selected.size} connector{selected.size !== 1 ? "s" : ""} selected
                </span>
                <span className="text-xs text-blue-700">
                  You can add more sources later from the Marketplace without changing the
                  projection model.
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="flex justify-between gap-3 pt-4">
        <Button variant="outline" onClick={onBack}>
          Back
        </Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => onComplete([])}>
            Skip
          </Button>
          <Button onClick={handleContinue} disabled={isSubmitting}>
            {isSubmitting ? "Setting up..." : "Complete Setup"}
          </Button>
        </div>
      </div>
    </div>
  );
}
