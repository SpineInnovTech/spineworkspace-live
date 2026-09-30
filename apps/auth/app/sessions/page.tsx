import { Badge, Button } from "@spineworkspace/one-access-ui";
import { SubPage, DataTable } from "../../components/subpage";
import { SESSIONS } from "../../lib/fixtures";

export default function SessionsPage() {
  return (
    <SubPage
      title="Active sessions"
      description="Signed-in sessions across all approved hosts and clients."
    >
      <DataTable
        columns={["User", "Host", "Client", "Scopes", "Issued", "Expires", "Status", ""]}
        rows={SESSIONS.map((s) => [
          <span key="u" className="font-medium text-foreground">
            {s.user}
          </span>,
          s.host,
          s.client,
          <span key="sc" className="text-xs text-muted-foreground">
            {s.scopes.join(", ")}
          </span>,
          s.issued,
          s.expires,
          <Badge key="st" variant={s.status === "active" ? "success" : "warning"}>
            {s.status}
          </Badge>,
          <Button key="a" variant="ghost" className="h-8 px-2 text-xs">
            Revoke
          </Button>,
        ])}
      />
    </SubPage>
  );
}
