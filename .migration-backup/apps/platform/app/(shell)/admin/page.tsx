import { SessionRecovery } from "@/components/shell/session-recovery";
import Link from "next/link";
import { getAdministrationViewer } from "@/components/access/owner-api";
import { BindingBadge, ConsolePage } from "@/components/console/module-page";
import { CUSTOMER_NAV_GROUPS } from "@/lib/navigation-catalog";

export const metadata = {
  title: "Administration — SpineWorkspace Platform",
};

export default async function AdminIndexPage() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;

  const group = CUSTOMER_NAV_GROUPS.find((entry) => entry.id === "admin");
  return (
    <ConsolePage
      route="/admin"
      title="Administration"
      description="Manage the organization bound to your One Access session."
    >
      <ul className="divide-y divide-border rounded-lg border border-border bg-card shadow-sm">
        {group?.destinations
          .filter((destination) => destination.route !== "/account")
          .map((destination) => (
            <li key={destination.id}>
              <Link
                href={destination.route}
                className="flex items-center gap-3 px-4 py-3 text-sm leading-6 hover:bg-accent/60"
              >
                <span className="font-medium">{destination.label}</span>
                <span className="min-w-0 flex-1 truncate text-sm leading-6 text-muted-foreground">
                  {destination.description ?? destination.contractName}
                </span>
                <BindingBadge binding={destination.binding} />
              </Link>
            </li>
          ))}
      </ul>
    </ConsolePage>
  );
}
