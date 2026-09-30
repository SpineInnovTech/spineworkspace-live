import { Badge } from "@spineworkspace/one-access-ui";
import { SubPage } from "../../components/subpage";
import { AUTH_ACTIVITY } from "../../lib/fixtures";

const kindVariant: Record<string, "info" | "success" | "destructive" | "warning" | "primary"> = {
  login: "info",
  consent: "success",
  grant: "primary",
  revoke: "warning",
  deny: "destructive",
  "redirect-blocked": "destructive",
  session: "info",
};

export default function ActivityPage() {
  return (
    <SubPage
      title="Auth activity"
      description="Audit timeline of sign-ins, consents, grants, and security events."
    >
      <ol className="relative flex flex-col gap-0 border-l border-border pl-6">
        {AUTH_ACTIVITY.map((e) => (
          <li key={e.id} className="relative pb-6 last:pb-0">
            <span
              className="absolute -left-[31px] top-1 h-2.5 w-2.5 rounded-full border-2 border-background bg-primary"
              aria-hidden
            />
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={kindVariant[e.kind] ?? "neutral"}>{e.kind}</Badge>
              <span className="text-xs text-muted-foreground">{e.at}</span>
            </div>
            <p className="mt-1.5 text-sm text-foreground leading-6">{e.message}</p>
            <p className="text-xs text-muted-foreground">{e.actor}</p>
          </li>
        ))}
      </ol>
    </SubPage>
  );
}
