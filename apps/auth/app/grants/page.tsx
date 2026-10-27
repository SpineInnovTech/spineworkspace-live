import { GrantBadge } from "@spineworkspace/one-access-ui";
import { SubPage, DataTable } from "../../components/subpage";
import { AUTH_GRANTS } from "../../lib/fixtures";

export default function GrantsPage() {
  return (
    <SubPage
      title="Scoped access grants"
      description="Signed, expiring grants issued to approved clients. Provider credentials stay with the host."
    >
      <DataTable
        columns={["Subject", "Audience", "Connection", "Scopes", "Purpose", "Status", "Expires"]}
        rows={AUTH_GRANTS.map((g) => [
          <span key="s" className="font-medium text-foreground">
            {g.subject}
          </span>,
          g.audience,
          g.connection,
          <span key="sc" className="font-mono text-xs text-muted-foreground">
            {g.scopes.join(", ")}
          </span>,
          <span key="p" className="text-xs text-muted-foreground">
            {g.purpose}
          </span>,
          <GrantBadge key="st" status={g.status} />,
          g.expires,
        ])}
      />
    </SubPage>
  );
}
