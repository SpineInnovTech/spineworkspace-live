import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Progress } from "../../ui/progress";

const projects = [
  { name: "Q2 GTM Optimization", owner: "Ops PMO", status: "on-track", completion: 72 },
  { name: "Revenue Data Standardization", owner: "RevOps", status: "at-risk", completion: 51 },
  { name: "Order-to-Cash Automation", owner: "Finance Ops", status: "on-track", completion: 63 },
];

const workflows = [
  { name: "Discount Approval", runs: 418, successRate: 98 },
  { name: "Escalation Routing", runs: 296, successRate: 95 },
  { name: "Invoice Reconciliation", runs: 184, successRate: 97 },
];

const accounts = [
  { name: "Enterprise Tier", count: 42 },
  { name: "Growth Tier", count: 113 },
  { name: "SMB Tier", count: 268 },
];

const tasks = [
  { title: "Map stale handoff fields", assignee: "Maya", priority: "high" },
  { title: "Close duplicate lead loops", assignee: "Anil", priority: "medium" },
  { title: "Audit SLA breach reasons", assignee: "Noah", priority: "low" },
];

const docs = ["Revenue Playbook v2.4", "Workflow Naming Standard", "Quarterly Ops Review Template"];

export function BizOpsProjectsView() {
  return (
    <div className="p-6 grid gap-4">
      {projects.map((project) => (
        <Card key={project.name}>
          <CardHeader>
            <CardTitle className="text-base">{project.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Owner: {project.owner}</span>
              <Badge variant={project.status === "at-risk" ? "destructive" : "secondary"}>
                {project.status}
              </Badge>
            </div>
            <Progress value={project.completion} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function BizOpsWorkflowsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Automation Workflows</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {workflows.map((workflow) => (
            <div
              key={workflow.name}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{workflow.name}</p>
                <p className="text-xs text-muted-foreground">{workflow.runs} runs this month</p>
              </div>
              <Badge>{workflow.successRate}% success</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function BizOpsAnalyticsView() {
  return (
    <div className="p-6 grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Cycle-Time Reduction</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">-18%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Process Compliance</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">93%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Manual Effort Saved</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">241 hrs</p>
        </CardContent>
      </Card>
    </div>
  );
}

export function BizOpsAccountsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Account Segments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {accounts.map((segment) => (
            <div
              key={segment.name}
              className="flex items-center justify-between rounded-md border p-3 text-sm"
            >
              <span>{segment.name}</span>
              <span className="font-semibold">{segment.count}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function BizOpsTasksView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>BizOps Task Queue</CardTitle>
          <Button size="sm">Add Task</Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {tasks.map((task) => (
            <div
              key={task.title}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{task.title}</p>
                <p className="text-xs text-muted-foreground">Assignee: {task.assignee}</p>
              </div>
              <Badge variant={task.priority === "high" ? "destructive" : "secondary"}>
                {task.priority}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function BizOpsDocsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Operations Documents</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {docs.map((doc) => (
            <div key={doc} className="rounded-md border px-3 py-2 text-sm">
              {doc}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
