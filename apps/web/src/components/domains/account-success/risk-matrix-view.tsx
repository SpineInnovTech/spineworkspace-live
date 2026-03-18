/**
 * Risk Matrix View — Visual risk assessment grid
 * Cherry-picked from Project Task Organizer, adapted for IntegrateWise
 */
import { useState } from "react";
import {
  AlertTriangle,
  Shield,
  TrendingDown,
  TrendingUp,
  Minus,
  ExternalLink,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { cn } from "../../ui/utils";

interface Risk {
  id: string;
  name: string;
  description: string;
  likelihood: "low" | "medium" | "high";
  impact: "low" | "medium" | "high";
  category: "financial" | "operational" | "technical" | "strategic" | "compliance";
  status: "active" | "mitigating" | "resolved";
  mitigationPlan?: string;
  owner: string;
  detectedAt: string;
}

const risks: Risk[] = [
  {
    id: "1",
    name: "Champion Departure",
    description:
      "Key advocate Mark Johnson leaving. New champion Jane Smith identified but onboarding needed.",
    likelihood: "high",
    impact: "high",
    category: "strategic",
    status: "mitigating",
    mitigationPlan: "Schedule technical deep-dive with Jane Smith within 48 hours",
    owner: "Sarah Kim",
    detectedAt: "2026-02-08",
  },
  {
    id: "2",
    name: "Feature Adoption Gap",
    description:
      "Only 5/8 modules actively used. Analytics and Security modules have low engagement.",
    likelihood: "medium",
    impact: "medium",
    category: "operational",
    status: "active",
    mitigationPlan: "Schedule training session on Analytics and Security features",
    owner: "Mike Chen",
    detectedAt: "2026-02-05",
  },
  {
    id: "3",
    name: "Budget Freeze Risk",
    description: "Customer mentioned potential budget review due to market conditions.",
    likelihood: "low",
    impact: "high",
    category: "financial",
    status: "active",
    mitigationPlan: "Prepare ROI documentation for QBR",
    owner: "Sarah Kim",
    detectedAt: "2026-02-10",
  },
  {
    id: "4",
    name: "API Rate Limiting",
    description: "Usage approaching tier limits. May need upgrade discussion.",
    likelihood: "medium",
    impact: "low",
    category: "technical",
    status: "resolved",
    mitigationPlan: "Proactive tier upgrade completed",
    owner: "Tom Wilson",
    detectedAt: "2026-02-01",
  },
];

const getSeverityColor = (likelihood: string, impact: string) => {
  const matrix: Record<string, Record<string, string>> = {
    low: { low: "bg-green-100", medium: "bg-yellow-100", high: "bg-orange-100" },
    medium: { low: "bg-yellow-100", medium: "bg-orange-100", high: "bg-red-100" },
    high: { low: "bg-orange-100", medium: "bg-red-100", high: "bg-red-200" },
  };
  return matrix[likelihood]?.[impact] || "bg-gray-100";
};

const getSeverityLabel = (likelihood: string, impact: string) => {
  if (likelihood === "high" && impact === "high") return "Critical";
  if (likelihood === "high" || impact === "high") return "High";
  if (likelihood === "medium" && impact === "medium") return "Medium";
  return "Low";
};

function RiskCard({ risk }: { risk: Risk }) {
  const severity = getSeverityLabel(risk.likelihood, risk.impact);
  const severityColors = {
    Critical: "text-red-600 bg-red-50 border-red-200",
    High: "text-orange-600 bg-orange-50 border-orange-200",
    Medium: "text-yellow-600 bg-yellow-50 border-yellow-200",
    Low: "text-green-600 bg-green-50 border-green-200",
  };

  const statusColors = {
    active: "text-red-500",
    mitigating: "text-amber-500",
    resolved: "text-green-500",
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-sm truncate">{risk.name}</h4>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5",
                  severityColors[severity as keyof typeof severityColors]
                )}
              >
                {severity}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{risk.description}</p>

            <div className="flex items-center gap-3 mt-3 text-xs">
              <span className={cn("font-medium", statusColors[risk.status])}>
                {risk.status.charAt(0).toUpperCase() + risk.status.slice(1)}
              </span>
              <span className="text-muted-foreground">Owner: {risk.owner}</span>
            </div>

            {risk.mitigationPlan && (
              <div className="mt-2 p-2 rounded bg-muted/50 text-xs">
                <span className="font-medium">Plan: </span>
                {risk.mitigationPlan}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function RiskMatrixView() {
  const [selectedCell, setSelectedCell] = useState<string | null>(null);

  const likelihoods = ["high", "medium", "low"] as const;
  const impacts = ["high", "medium", "low"] as const;

  const getRisksForCell = (likelihood: string, impact: string) => {
    return risks.filter((r) => r.likelihood === likelihood && r.impact === impact);
  };

  const getCellStats = (likelihood: string, impact: string) => {
    const cellRisks = getRisksForCell(likelihood, impact);
    const active = cellRisks.filter((r) => r.status === "active").length;
    const mitigating = cellRisks.filter((r) => r.status === "mitigating").length;
    return { total: cellRisks.length, active, mitigating };
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Risk Matrix</h2>
          <p className="text-sm text-muted-foreground">Likelihood vs Impact assessment</p>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Add Risk
        </Button>
      </div>

      {/* Matrix Grid */}
      <div className="grid grid-cols-[auto_repeat(3,1fr)] gap-2">
        {/* Header Row */}
        <div className="flex items-end justify-end pb-2 pr-2">
          <span className="text-xs text-muted-foreground font-medium">
            Likelihood →<br />↓ Impact
          </span>
        </div>
        {impacts.map((impact) => (
          <div key={impact} className="text-center pb-2">
            <span className="text-xs font-medium uppercase">{impact}</span>
          </div>
        ))}

        {/* Matrix Rows */}
        {likelihoods.map((likelihood) => (
          <div key={likelihood} className="contents">
            {/* Row Label */}
            <div className="flex items-center justify-end pr-4">
              <span className="text-xs font-medium uppercase">{likelihood}</span>
            </div>

            {/* Cells */}
            {impacts.map((impact) => {
              const stats = getCellStats(likelihood, impact);
              const isSelected = selectedCell === `${likelihood}-${impact}`;

              return (
                <button
                  key={impact}
                  onClick={() => setSelectedCell(isSelected ? null : `${likelihood}-${impact}`)}
                  className={cn(
                    "relative rounded-lg p-3 min-h-[80px] transition-all",
                    getSeverityColor(likelihood, impact),
                    isSelected && "ring-2 ring-primary ring-inset"
                  )}
                >
                  {stats.total > 0 && (
                    <div className="flex flex-col items-center justify-center h-full">
                      <span className="text-lg font-bold">{stats.total}</span>
                      <span className="text-[10px] text-muted-foreground">risks</span>
                      {stats.active > 0 && (
                        <Badge variant="destructive" className="mt-1 text-[9px] px-1">
                          {stats.active} active
                        </Badge>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Risk Details */}
      {selectedCell ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">
              {selectedCell.split("-")[0].charAt(0).toUpperCase() +
                selectedCell.split("-")[0].slice(1)}{" "}
              Likelihood ×{" "}
              {selectedCell.split("-")[1].charAt(0).toUpperCase() +
                selectedCell.split("-")[1].slice(1)}{" "}
              Impact Risks
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {getRisksForCell(
              selectedCell.split("-")[0] as Risk["likelihood"],
              selectedCell.split("-")[1] as Risk["impact"]
            ).map((risk) => (
              <RiskCard key={risk.id} risk={risk} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h3 className="font-semibold">All Active Risks</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {risks.map((risk) => (
              <RiskCard key={risk.id} risk={risk} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
