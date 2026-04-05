import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const tickets = [
  { id: "TCK-1124", subject: "SSO redirect loop", priority: "high", status: "open" },
  { id: "TCK-1125", subject: "Billing mismatch", priority: "medium", status: "in-progress" },
  { id: "TCK-1126", subject: "Workflow delay", priority: "low", status: "waiting" },
];

const customers = [
  { name: "Acme Corp", tier: "Enterprise", health: 89 },
  { name: "Northwind", tier: "Growth", health: 82 },
  { name: "BlueSky", tier: "SMB", health: 75 },
];

const knowledge = [
  "How to configure approval thresholds",
  "Troubleshooting webhook retries",
  "Understanding signal confidence scores",
];

const csat = [
  { metric: "Overall CSAT", value: 87 },
  { metric: "First Response", value: 91 },
  { metric: "Resolution Quality", value: 84 },
];

export function ServiceTicketsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Ticket Queue</CardTitle>
          <Button size="sm">Create Ticket</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">
                  {ticket.id} - {ticket.subject}
                </p>
                <p className="text-xs text-muted-foreground">{ticket.status}</p>
              </div>
              <Badge variant={ticket.priority === "high" ? "destructive" : "secondary"}>
                {ticket.priority}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ServiceCustomersView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Customer Service Health</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {customers.map((customer) => (
            <div key={customer.name} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>
                  {customer.name} ({customer.tier})
                </span>
                <span>{customer.health}%</span>
              </div>
              <Progress value={customer.health} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ServiceKnowledgeView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Knowledge Base</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {knowledge.map((article) => (
            <div key={article} className="rounded-md border px-3 py-2 text-sm">
              {article}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ServiceAnalyticsView() {
  return (
    <div className="p-6 grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Ticket SLA</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">94%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Avg Resolution Time</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">6.2h</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Escalation Rate</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">8%</p>
        </CardContent>
      </Card>
    </div>
  );
}

export function ServiceCSATView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>CSAT Metrics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {csat.map((entry) => (
            <div key={entry.metric} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>{entry.metric}</span>
                <span>{entry.value}%</span>
              </div>
              <Progress value={entry.value} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
