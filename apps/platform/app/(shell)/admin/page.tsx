import Link from "next/link";
import { Banner } from "@spineworkspace/design-system";
import { BindingBadge, ConsolePage } from "@/components/console/module-page";
import { CUSTOMER_NAV_GROUPS } from "@/lib/navigation-catalog";

/**
 * Administration — reads identity from One Access and One Auth. It does not
 * implement a second tenant-management system.
 */
export default function AdminIndexPage() {
  const group = CUSTOMER_NAV_GROUPS.find((g) => g.id === "admin");
  return (
    <ConsolePage route="/admin" title="Administration" description="One Auth is the authentication authority.">
      <div className="flex max-w-3xl flex-col gap-3">
        <Banner variant="policy" title="Roles are edited only in One Access">
          This console reads claims; it never mutates a role or tenant.
        </Banner>
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
          {group?.destinations.map((d) => (
            <li key={d.id}>
              <Link href={d.route} className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-accent/60">
                <span className="font-medium">{d.label}</span>
                <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{d.description ?? d.contractName}</span>
                <BindingBadge binding={d.binding} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </ConsolePage>
  );
}
