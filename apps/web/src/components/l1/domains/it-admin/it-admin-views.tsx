import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const users = [
  { name: "Nadia Reed", role: "Admin", status: "active" },
  { name: "Arjun Patel", role: "Analyst", status: "active" },
  { name: "Mina Park", role: "Contractor", status: "pending" },
];

const roles = [
  { name: "Platform Admin", members: 4 },
  { name: "Ops Manager", members: 12 },
  { name: "Domain Contributor", members: 39 },
];

const integrations = [
  { name: "HubSpot", health: 98 },
  { name: "NetSuite", health: 94 },
  { name: "Slack", health: 99 },
  { name: "Stripe", health: 97 },
];

const auditLogs = [
  "Role updated for Mina Park",
  "MFA policy rotated",
  "Service token regenerated",
  "SCIM sync completed",
];

export function ITUsersView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>User Directory</CardTitle>
          <Button size="sm">Invite User</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {users.map((user) => (
            <div
              key={user.name}
              className="flex items-center justify-between rounded-md border p-3"
            >
              <div>
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-muted-foreground">{user.role}</p>
              </div>
              <Badge variant={user.status === "active" ? "secondary" : "outline"}>
                {user.status}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ITPermissionsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Roles & Permissions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {roles.map((role) => (
            <div
              key={role.name}
              className="flex items-center justify-between rounded-md border p-3 text-sm"
            >
              <span>{role.name}</span>
              <span className="font-semibold">{role.members} members</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ITIntegrationsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Integration Health</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {integrations.map((integration) => (
            <div key={integration.name} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span>{integration.name}</span>
                <span>{integration.health}%</span>
              </div>
              <Progress value={integration.health} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ITAuditLogsView() {
  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle>Audit Logs</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {auditLogs.map((log) => (
            <div key={log} className="rounded-md border px-3 py-2 text-sm">
              {log}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function ITComplianceView() {
  return (
    <div className="p-6 grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>MFA Coverage</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">97%</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Policy Score</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">A-</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Open Findings</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">3</p>
        </CardContent>
      </Card>
    </div>
  );
}
