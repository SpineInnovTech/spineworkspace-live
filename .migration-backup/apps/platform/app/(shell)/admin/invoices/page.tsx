import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { AccessData, AccessTable } from "@/components/access/access-data";
import { getAdministrationViewer, readInvoices } from "@/components/access/owner-api";
import { Panel } from "@spineworkspace/design-system/primitives";

export const metadata = { title: "Invoices — SpineWorkspace Platform" };

/** Invoices: the organization's invoices as Billing reports them. Read-only. */
export default async function Page() {
  const viewer = await getAdministrationViewer();
  if (!viewer) return <SessionRecovery />;
  const invoices = await readInvoices(viewer);
  return (
    <ConsolePage route="/admin/invoices" description="Invoices returned by Billing." binding="bound">
      <Panel title="Invoices" description="Billing owns invoices. Downloading or paying one remains a commercial operation.">
        <AccessData state={invoices}>
          {(records) => (
            <AccessTable
              headers={["Invoice", "Status", "Amount", "Created"]}
              empty="Billing returned no invoices for this organization."
              rows={records.map((invoice) => ({
                id: invoice.id,
                cells: [
                  <span key="id" className="font-mono text-xs">{invoice.id}</span>,
                  invoice.status ?? "—",
                  invoice.amount === null ? "—" : `${invoice.amount.toLocaleString("en-US")}${invoice.currency ? ` ${invoice.currency.toUpperCase()}` : ""}`,
                  invoice.createdAt ? new Date(invoice.createdAt).toLocaleString("en-US") : "—",
                ],
              }))}
            />
          )}
        </AccessData>
      </Panel>
    </ConsolePage>
  );
}
