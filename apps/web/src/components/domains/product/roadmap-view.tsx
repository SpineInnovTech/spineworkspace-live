/**
 * Product — Roadmap View
 * Real module for CTX_PRODUCT. Feature roadmap with timeline, priorities, and stakeholder feedback.
 */
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Rocket, Calendar, TrendingUp, Users, Target, Clock } from "lucide-react";

interface Feature {
  id: string;
  title: string;
  description: string;
  status: "ideation" | "planning" | "development" | "testing" | "launched";
  priority: "p0" | "p1" | "p2" | "p3";
  quarter: "Q1 2026" | "Q2 2026" | "Q3 2026" | "Q4 2026" | "Backlog";
  stakeholder: string;
  effort: "XS" | "S" | "M" | "L" | "XL";
  customerRequests: number;
  tags: string[];
}

// Stub data — replace with Spine product.feature when connector wired
const STUB_FEATURES: Feature[] = [
  {
    id: "FEAT-001",
    title: "Advanced Analytics Dashboard",
    description:
      "Interactive dashboard with custom metrics, filtering, and drill-down capabilities",
    status: "development",
    priority: "p0",
    quarter: "Q1 2026",
    stakeholder: "Enterprise Customers",
    effort: "L",
    customerRequests: 23,
    tags: ["Analytics", "Dashboard", "Enterprise"],
  },
  {
    id: "FEAT-002",
    title: "Bulk Data Import/Export",
    description: "Allow users to import/export large datasets via CSV, Excel, and API",
    status: "planning",
    priority: "p1",
    quarter: "Q2 2026",
    stakeholder: "Operations Teams",
    effort: "M",
    customerRequests: 18,
    tags: ["Import", "Export", "Data Management"],
  },
  {
    id: "FEAT-003",
    title: "Mobile App MVP",
    description: "Native mobile app for iOS/Android with core functionality",
    status: "ideation",
    priority: "p2",
    quarter: "Q3 2026",
    stakeholder: "Field Teams",
    effort: "XL",
    customerRequests: 31,
    tags: ["Mobile", "iOS", "Android", "MVP"],
  },
  {
    id: "FEAT-004",
    title: "API Rate Limiting",
    description: "Implement sophisticated rate limiting for API endpoints",
    status: "launched",
    priority: "p1",
    quarter: "Q1 2026",
    stakeholder: "API Users",
    effort: "S",
    customerRequests: 12,
    tags: ["API", "Security", "Infrastructure"],
  },
  {
    id: "FEAT-005",
    title: "Advanced Search & Filtering",
    description: "Global search across all entities with faceted filtering",
    status: "testing",
    priority: "p0",
    quarter: "Q1 2026",
    stakeholder: "All Users",
    effort: "M",
    customerRequests: 45,
    tags: ["Search", "UX", "Performance"],
  },
];

const STATUS_CONFIG = {
  ideation: { color: "bg-gray-500/10 text-gray-600", label: "Ideation" },
  planning: { color: "bg-blue-500/10 text-blue-600", label: "Planning" },
  development: { color: "bg-orange-500/10 text-orange-600", label: "Development" },
  testing: { color: "bg-purple-500/10 text-purple-600", label: "Testing" },
  launched: { color: "bg-green-500/10 text-green-600", label: "Launched" },
};

const PRIORITY_CONFIG = {
  p0: { color: "bg-red-500/10 text-red-600", label: "P0" },
  p1: { color: "bg-orange-500/10 text-orange-600", label: "P1" },
  p2: { color: "bg-blue-500/10 text-blue-600", label: "P2" },
  p3: { color: "bg-muted text-muted-foreground", label: "P3" },
};

const EFFORT_CONFIG = {
  XS: { color: "bg-green-500/10 text-green-600", weeks: "1-2 weeks" },
  S: { color: "bg-blue-500/10 text-blue-600", weeks: "3-4 weeks" },
  M: { color: "bg-yellow-500/10 text-yellow-600", weeks: "2-3 months" },
  L: { color: "bg-orange-500/10 text-orange-600", weeks: "3-6 months" },
  XL: { color: "bg-red-500/10 text-red-600", weeks: "6+ months" },
};

export function RoadmapView() {
  const [features] = useState(STUB_FEATURES);
  const [quarterFilter, setQuarterFilter] = useState("all");

  const quarters = ["all", ...Array.from(new Set(features.map((f) => f.quarter)))];

  const filtered = features.filter(
    (feature) => quarterFilter === "all" || feature.quarter === quarterFilter
  );

  const stats = {
    inDevelopment: features.filter((f) => f.status === "development").length,
    launched: features.filter((f) => f.status === "launched").length,
    p0p1: features.filter((f) => f.priority === "p0" || f.priority === "p1").length,
    totalRequests: features.reduce((sum, f) => sum + f.customerRequests, 0),
  };

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Rocket className="w-5 h-5 text-primary" />
            Product Roadmap
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Feature planning, development timeline, and stakeholder feedback tracking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={quarterFilter}
            onChange={(e) => setQuarterFilter(e.target.value)}
            className="px-3 py-2 bg-secondary rounded-md text-sm border-none outline-none focus:ring-2 focus:ring-primary/20"
            aria-label="Filter by quarter"
          >
            {quarters.map((quarter) => (
              <option key={quarter} value={quarter}>
                {quarter === "all" ? "All Quarters" : quarter}
              </option>
            ))}
          </select>
          <Button size="sm">New Feature</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-orange-600" />
              <span className="text-sm text-muted-foreground">In Development</span>
            </div>
            <div className="text-2xl font-bold">{stats.inDevelopment}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Rocket className="w-4 h-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Launched</span>
            </div>
            <div className="text-2xl font-bold">{stats.launched}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="w-4 h-4 text-red-600" />
              <span className="text-sm text-muted-foreground">High Priority</span>
            </div>
            <div className="text-2xl font-bold">{stats.p0p1}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-purple-600" />
              <span className="text-sm text-muted-foreground">Requests</span>
            </div>
            <div className="text-2xl font-bold">{stats.totalRequests}</div>
          </CardContent>
        </Card>
      </div>

      {/* Feature Cards */}
      <div className="space-y-4">
        {filtered.map((feature) => {
          const statusConfig = STATUS_CONFIG[feature.status];
          const priorityConfig = PRIORITY_CONFIG[feature.priority];
          const effortConfig = EFFORT_CONFIG[feature.effort];

          return (
            <Card key={feature.id} className="hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-semibold">{feature.id}</span>
                      <Badge className={priorityConfig.color}>{priorityConfig.label}</Badge>
                      <Badge className={statusConfig.color}>{statusConfig.label}</Badge>
                      <Badge variant="outline">{feature.quarter}</Badge>
                    </div>
                    <h3 className="text-sm font-medium mb-1">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {feature.description}
                    </p>
                  </div>
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {feature.stakeholder}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Effort: {feature.effort} ({effortConfig.weeks})
                  </span>
                  <span className="flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    {feature.customerRequests} requests
                  </span>
                </div>

                {feature.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap">
                    {feature.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] px-1.5 py-0.5">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
