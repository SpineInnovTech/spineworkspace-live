/**
 * Renewals View — Renewal tracking and pipeline management
 * Cherry-picked from Project Task Organizer, adapted for IntegrateWise
 */
import { useState } from "react";
import {
  Calendar,
  DollarSign,
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Clock,
  ChevronRight,
  Filter,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Progress } from "../../ui/progress";
import { cn } from "../../ui/utils";
import { HealthBadge } from "./health-gauge";

interface Renewal {
  id: string;
  accountName: string;
  arr: number;
  renewalDate: string;
  daysUntilRenewal: number;
  healthScore: number;
  confidence: number;
  status: "onTrack" | "atRisk" | "critical" | "closedWon" | "closedLost";
  expansionPotential: number;
  lastInteraction: string;
  assignedCSM: string;
}

const renewals: Renewal[] = [
  {
    id: "1",
    accountName: "Nexlify",
    arr: 240000,
    renewalDate: "2026-02-15",
    daysUntilRenewal: 6,
    healthScore: 8.2,
    confidence: 85,
    status: "onTrack",
    expansionPotential: 80000,
    lastInteraction: "2 days ago",
    assignedCSM: "Sarah Kim",
  },
  {
    id: "2",
    accountName: "TechCorp Inc",
    arr: 180000,
    renewalDate: "2026-03-01",
    daysUntilRenewal: 20,
    healthScore: 7.5,
    confidence: 72,
    status: "onTrack",
    expansionPotential: 45000,
    lastInteraction: "5 days ago",
    assignedCSM: "Mike Chen",
  },
  {
    id: "3",
    accountName: "Global Solutions",
    arr: 320000,
    renewalDate: "2026-02-28",
    daysUntilRenewal: 19,
    healthScore: 6.8,
    confidence: 65,
    status: "atRisk",
    expansionPotential: 120000,
    lastInteraction: "1 week ago",
    assignedCSM: "Sarah Kim",
  },
  {
    id: "4",
    accountName: "StartupXYZ",
    arr: 85000,
    renewalDate: "2026-03-15",
    daysUntilRenewal: 34,
    healthScore: 5.5,
    confidence: 45,
    status: "critical",
    expansionPotential: 0,
    lastInteraction: "2 weeks ago",
    assignedCSM: "Ana Rodriguez",
  },
  {
    id: "5",
    accountName: "Enterprise Co",
    arr: 500000,
    renewalDate: "2026-04-01",
    daysUntilRenewal: 51,
    healthScore: 9.1,
    confidence: 95,
    status: "onTrack",
    expansionPotential: 200000,
    lastInteraction: "Yesterday",
    assignedCSM: "Sarah Kim",
  },
];

const stats = {
  totalARR: renewals.reduce((sum, r) => sum + r.arr, 0),
  atRiskARR: renewals
    .filter((r) => r.status === "atRisk" || r.status === "critical")
    .reduce((sum, r) => sum + r.arr, 0),
  expansionPotential: renewals.reduce((sum, r) => sum + r.expansionPotential, 0),
  avgConfidence: Math.round(renewals.reduce((sum, r) => sum + r.confidence, 0) / renewals.length),
};

function RenewalCard({ renewal }: { renewal: Renewal }) {
  const statusConfig = {
    onTrack: { label: "On Track", color: "bg-green-500", icon: CheckCircle },
    atRisk: { label: "At Risk", color: "bg-amber-500", icon: AlertCircle },
    critical: { label: "Critical", color: "bg-red-500", icon: AlertCircle },
    closedWon: { label: "Renewed", color: "bg-blue-500", icon: CheckCircle },
    closedLost: { label: "Churned", color: "bg-gray-500", icon: AlertCircle },
  };

  const config = statusConfig[renewal.status];
  const StatusIcon = config.icon;

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium">{renewal.accountName}</h4>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5",
                  config.color.replace("bg-", "border-").replace("-500", "-200")
                )}
              >
                {config.label}
              </Badge>
            </div>

            <div className="flex items-center gap-4 mt-2 text-sm">
              <span className="font-semibold">${(renewal.arr / 1000).toFixed(0)}k ARR</span>
              <span className="text-muted-foreground">•</span>
              <span
                className={cn(
                  renewal.daysUntilRenewal <= 7
                    ? "text-red-500 font-medium"
                    : "text-muted-foreground"
                )}
              >
                {renewal.daysUntilRenewal} days left
              </span>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Renewal Confidence</span>
                <span className="font-medium">{renewal.confidence}%</span>
              </div>
              <Progress value={renewal.confidence} className="h-1.5" />
            </div>

            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
              <span>CSM: {renewal.assignedCSM}</span>
              <span>Last: {renewal.lastInteraction}</span>
            </div>

            {renewal.expansionPotential > 0 && (
              <div className="mt-3 p-2 rounded bg-green-50 dark:bg-green-950/20 text-xs">
                <span className="text-green-600 font-medium flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />$
                  {(renewal.expansionPotential / 1000).toFixed(0)}k expansion potential
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-col items-end gap-2">
            <HealthBadge score={renewal.healthScore} size="sm" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function RenewalsView() {
  const [filter, setFilter] = useState<string>("all");

  const filteredRenewals = renewals.filter((r) => {
    if (filter === "all") return true;
    if (filter === "atRisk") return r.status === "atRisk" || r.status === "critical";
    if (filter === "onTrack") return r.status === "onTrack";
    if (filter === "thisMonth") return r.daysUntilRenewal <= 30;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Renewal Pipeline</h2>
          <p className="text-sm text-muted-foreground">Track and manage upcoming renewals</p>
        </div>
        <Button size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Add Renewal
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-primary" />
              <span className="text-sm text-muted-foreground">Total ARR at Risk</span>
            </div>
            <p className="text-2xl font-bold mt-1">${(stats.totalARR / 1000000).toFixed(2)}M</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <span className="text-sm text-muted-foreground">At Risk ARR</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-red-500">
              ${(stats.atRiskARR / 1000000).toFixed(2)}M
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm text-muted-foreground">Expansion Potential</span>
            </div>
            <p className="text-2xl font-bold mt-1 text-green-500">
              ${(stats.expansionPotential / 1000000).toFixed(2)}M
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-blue-500" />
              <span className="text-sm text-muted-foreground">Avg Confidence</span>
            </div>
            <p className="text-2xl font-bold mt-1">{stats.avgConfidence}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-muted-foreground" />
        {[
          { id: "all", label: "All Renewals" },
          { id: "thisMonth", label: "This Month" },
          { id: "onTrack", label: "On Track" },
          { id: "atRisk", label: "At Risk" },
        ].map((f) => (
          <Button
            key={f.id}
            variant={filter === f.id ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      {/* Renewals Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredRenewals.map((renewal) => (
          <RenewalCard key={renewal.id} renewal={renewal} />
        ))}
      </div>
    </div>
  );
}
