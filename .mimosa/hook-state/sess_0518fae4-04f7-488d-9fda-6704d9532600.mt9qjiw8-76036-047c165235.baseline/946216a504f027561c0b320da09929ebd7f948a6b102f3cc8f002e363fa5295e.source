"use client";

import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Bug, AlertTriangle, AlertCircle, CheckCircle2 } from "lucide-react";

const bugs = [
  {
    id: "ENG-8021",
    title: "Memory leak in Projection Engine during bulk hydrate",
    severity: "Critical",
    status: "In Progress",
    component: "Core/Hydration",
    assignee: "Alex K.",
    reportedAt: "2h ago",
  },
  {
    id: "ENG-8044",
    title: "Canvas unmounts when websocket reconnects",
    severity: "High",
    status: "Triage",
    component: "UI/Canvas",
    assignee: "Unassigned",
    reportedAt: "5h ago",
  },
  {
    id: "ENG-8052",
    title: "Twin chat drops context after 50 turns",
    severity: "Medium",
    status: "Backlog",
    component: "AI/Twin",
    assignee: "Sarah J.",
    reportedAt: "1d ago",
  },
  {
    id: "ENG-8012",
    title: "Missing padding on mobile sidebar",
    severity: "Low",
    status: "Resolved",
    component: "UI/Shell",
    assignee: "Mike T.",
    reportedAt: "3d ago",
  },
];

export function ProductBugsView() {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Defect Tracking</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Triage, assign, and monitor engineering defects.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button>
            <Bug className="mr-2 h-4 w-4" /> Report Bug
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground">Open Bugs</div>
              <div className="text-3xl font-bold mt-2">142</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Critical <AlertCircle className="h-4 w-4 text-red-500" />
              </div>
              <div className="text-3xl font-bold mt-2 text-red-600">3</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                High <AlertTriangle className="h-4 w-4 text-amber-500" />
              </div>
              <div className="text-3xl font-bold mt-2 text-amber-600">18</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                Resolved (7d) <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="text-3xl font-bold mt-2 text-emerald-600">45</div>
            </CardContent>
          </Card>
        </div>

        <Card className="flex-1">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div className="relative w-96">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search defect title, component, or ID..." className="pl-8" />
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50 text-left text-muted-foreground">
                  <th className="px-6 py-3 font-medium">Issue</th>
                  <th className="px-6 py-3 font-medium">Severity</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 font-medium">Component</th>
                  <th className="px-6 py-3 font-medium">Assignee</th>
                  <th className="px-6 py-3 font-medium">Reported</th>
                </tr>
              </thead>
              <tbody className="[&_tr]:border-b [&_tr:last-child]:border-0">
                {bugs.map((bug) => (
                  <tr key={bug.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-foreground">{bug.title}</div>
                      <div className="text-xs text-muted-foreground font-mono mt-1">{bug.id}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant="outline"
                        className={
                          bug.severity === "Critical"
                            ? "bg-red-100 text-red-700 border-red-200"
                            : bug.severity === "High"
                              ? "bg-amber-100 text-amber-700 border-amber-200"
                              : bug.severity === "Medium"
                                ? "bg-blue-100 text-blue-700 border-blue-200"
                                : "bg-gray-100 text-gray-700 border-gray-200"
                        }
                      >
                        {bug.severity}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 font-medium text-muted-foreground">{bug.status}</td>
                    <td className="px-6 py-4 text-muted-foreground">{bug.component}</td>
                    <td className="px-6 py-4 font-medium">{bug.assignee}</td>
                    <td className="px-6 py-4 text-muted-foreground">{bug.reportedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
