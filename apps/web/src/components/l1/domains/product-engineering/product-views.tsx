import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const roadmap = [
  { quarter: "Q2", item: "Unified Domain APIs", status: "in-progress" },
  { quarter: "Q2", item: "Cognitive Briefing Assistant", status: "planned" },
  { quarter: "Q3", item: "Signal Explainability Layer", status: "planned" },
];

const features = [
  { title: "Cross-domain command palette", owner: "Platform", progress: 82 },
  { title: "Workflow approvals redesign", owner: "Experience", progress: 61 },
  { title: "Entity360 timeline", owner: "Data", progress: 47 },
];

const bugs = [
  { title: "SSE reconnect edge-case", severity: "high" },
  { title: "Dashboard flicker on hydration", severity: "medium" },
  { title: "Token refresh race", severity: "critical" },
];

const sprints = [
  { name: "Sprint 38", velocity: 52 },
  { name: "Sprint 39", velocity: 49 },
  { name: "Sprint 40", velocity: 55 },
];

export function ProductRoadmapView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Roadmap</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {roadmap.map((item) => (
            <div
              key={item.item}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{item.item}</p>
                <p className="text-xs text-muted-foreground">{item.quarter}</p>
              </div>
              <Badge variant={item.status === "in-progress" ? "secondary" : "outline"}>
                {item.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProductFeaturesView() {
  return (
    <div className="p-6 grid gap-4">
      {features.map((feature) => (
        <Card key={feature.title}>
          <CardHeader>
            <CardTitle className="text-base">{feature.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground">Owner: {feature.owner}</p>
            <Progress value={feature.progress} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ProductBugsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Bug Queue</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {bugs.map((bug) => (
            <div
              key={bug.title}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <span className="text-sm">{bug.title}</span>
              <Badge variant={bug.severity === "critical" ? "destructive" : "secondary"}>
                {bug.severity}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProductSprintsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Sprint Velocity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {sprints.map((sprint) => (
            <div key={sprint.name} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>{sprint.name}</span>
                <span>{sprint.velocity} points</span>
              </div>
              <Progress value={Math.min(100, sprint.velocity)} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ProductTasksView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Engineering Tasks</CardTitle>
          <Button size="sm">Create Task</Button>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="rounded-md border p-3">Finalize signal queue retry policy</div>
          <div className="rounded-md border p-3">Harden tenant context validation</div>
          <div className="rounded-md border p-3">Optimize drawer hydration payload</div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ProductReleasesView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Release Train</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="rounded-md border p-3">v3.6.4 — queued for staging validation</div>
          <div className="rounded-md border p-3">v3.6.3 — deployed to production</div>
          <div className="rounded-md border p-3">v3.7.0-beta — internal preview</div>
        </CardContent>
      </Card>
    </div>
  );
}
