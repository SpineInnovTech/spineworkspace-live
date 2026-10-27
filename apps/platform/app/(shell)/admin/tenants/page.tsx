import { tenants } from "@/lib/admin-data";
import { Card } from "@/components/admin/primitives";
import { TenantTable } from "@/components/admin/tenant-table";

export const metadata = {
  title: "Control Board · Tenants",
};

export default function AdminTenantsPage() {
  const totalMrr = tenants.reduce((sum, t) => sum + t.mrr, 0);
  const active = tenants.filter((t) => t.status === "active").length;
  const trialing = tenants.filter((t) => t.status === "trialing").length;
  const atRisk = tenants.filter((t) => t.status === "past_due" || t.status === "suspended").length;

  const summary = [
    { label: "Total tenants", value: String(tenants.length) },
    { label: "Active", value: String(active) },
    { label: "Trialing", value: String(trialing) },
    { label: "At risk", value: String(atRisk) },
    { label: "Total MRR", value: `$${totalMrr.toLocaleString()}` },
  ];

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Tenant summary">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {summary.map((s) => (
            <Card key={s.label} className="p-4">
              <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
              <p className="mt-1.5 text-lg font-semibold tracking-tight text-foreground">
                {s.value}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <TenantTable tenants={tenants} />
    </div>
  );
}
