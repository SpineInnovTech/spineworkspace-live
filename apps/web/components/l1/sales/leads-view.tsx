"use client";

import { useProjectionPayload } from "@/lib/hooks/use-hydrate-projection";
import { metadataText } from "@/components/domain-views/sales/shared";

/** Read-only lead evidence from the currently authorized Sales projection. */
export function SalesLeadsView() {
  const payload = useProjectionPayload();
  const leads = payload?.workbench.entities.lead;
  const invalid = Array.isArray(leads) && leads.some((lead) => lead.entity_type !== "lead");
  return (
    <section aria-label="Sales leads" className="space-y-4 p-6">
      <h2 className="text-lg font-semibold">Leads</h2>
      {!Array.isArray(leads) || invalid ? (
        <p role="status">Lead data is unavailable for this view.</p>
      ) : leads.length === 0 ? (
        <p role="status">No leads in this scope.</p>
      ) : (
        <div role="region" aria-label="Sales leads table" tabIndex={0} className="overflow-x-auto rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <table className="w-full text-left text-sm" aria-label="Authorized leads">
            <thead className="border-b bg-muted/40">
              <tr>
                {["Lead", "Company", "Email", "Source", "Status"].map((label) => (
                  <th key={label} scope="col" className="px-4 py-3 font-medium">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td className="px-4 py-3 font-medium">{lead.name || "Unnamed lead"}</td>
                  <td className="px-4 py-3">
                    {metadataText(lead, "company", "account_name") ?? "—"}
                  </td>
                  <td className="px-4 py-3">{metadataText(lead, "email") ?? "—"}</td>
                  <td className="px-4 py-3">{metadataText(lead, "source") ?? "—"}</td>
                  <td className="px-4 py-3">{metadataText(lead, "stage") ?? lead.status ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
