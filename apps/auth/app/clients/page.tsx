import { Badge, Button } from "@spineworkspace/one-access-ui";
import { SubPage, DataTable } from "../../components/subpage";
import { CLIENT_APPS } from "../../lib/fixtures";

export default function ClientsPage() {
  return (
    <SubPage
      title="Approved client registry"
      description="Applications permitted to request scoped access through the central portal."
    >
      <DataTable
        columns={["Application", "Client ID", "Host", "Scopes", "Status", "Grants", ""]}
        rows={CLIENT_APPS.map((c) => [
          <span key="n" className="font-medium text-foreground">
            {c.name}
          </span>,
          <code key="id" className="font-mono text-xs text-muted-foreground">
            {c.clientId}
          </code>,
          c.host,
          <span key="s" className="text-xs text-muted-foreground">
            {c.scopes.length} scopes
          </span>,
          <Badge
            key="st"
            variant={
              c.status === "active" ? "success" : c.status === "pending" ? "info" : "neutral"
            }
          >
            {c.status}
          </Badge>,
          c.grants,
          <Button key="a" variant="ghost" className="h-8 px-2 text-xs">
            Manage
          </Button>,
        ])}
      />
    </SubPage>
  );
}
