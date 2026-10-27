import { Badge } from "@spineworkspace/one-access-ui";
import { SubPage, DataTable } from "../../components/subpage";
import { CONSENTS } from "../../lib/fixtures";

export default function ConsentPage() {
  return (
    <SubPage
      title="Consent history"
      description="Record of consent decisions made by users for client applications."
    >
      <DataTable
        columns={["User", "Client", "Scopes", "Decision", "When"]}
        rows={CONSENTS.map((c) => [
          <span key="u" className="font-medium text-foreground">
            {c.user}
          </span>,
          c.client,
          <span key="s" className="text-xs text-muted-foreground">
            {c.scopes.join(", ")}
          </span>,
          <Badge key="d" variant={c.decision === "granted" ? "success" : "destructive"}>
            {c.decision}
          </Badge>,
          c.at,
        ])}
      />
    </SubPage>
  );
}
