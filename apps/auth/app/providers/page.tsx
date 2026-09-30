import { HealthBadge } from "@spineworkspace/one-access-ui";
import { SubPage, DataTable } from "../../components/subpage";
import { PROVIDERS } from "../../lib/fixtures";

export default function ProvidersPage() {
  return (
    <SubPage
      title="Connected providers"
      description="Provider-owned connections. Clients receive scoped grants, never credentials."
    >
      <DataTable
        columns={["Provider", "Account", "Scopes", "Health", "Shared with"]}
        rows={PROVIDERS.map((p) => [
          <span key="p" className="font-medium text-foreground">
            {p.provider}
          </span>,
          <code key="a" className="font-mono text-xs text-muted-foreground">
            {p.account}
          </code>,
          <span key="s" className="text-xs text-muted-foreground">
            {p.scopes.join(", ")}
          </span>,
          <HealthBadge key="h" status={p.health} />,
          <span key="sh" className="text-xs text-muted-foreground">
            {p.sharedWith.length ? p.sharedWith.join(", ") : "Not shared"}
          </span>,
        ])}
      />
    </SubPage>
  );
}
