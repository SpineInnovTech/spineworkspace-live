import { ConsolePage } from "@/components/console/module-page";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";

export const dynamic = "force-dynamic";

export default function TAMEscalationsPage() {
  return (
    <ConsolePage
      route="/technical-operations/escalations"
      title="TAM Escalations"
      description="Technical escalation management, SLA tracking, resolution tracking"
    >
      <Banner variant="info" title="TAM Escalations — Contract Pending">
        This page requires the <code>tam-escalations</code> read contract. Currently showing mock structure.
        Connect to authenticated Gateway when contract is published.
      </Banner>
      <Panel title="Escalation Board" description="Technical escalation management with SLA tracking and resolution tracking">
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">ID</th>
                  <th className="text-left p-2">Account</th>
                  <th className="text-left p-2">Severity</th>
                  <th className="text-left p-2">SLA</th>
                  <th className="text-left p-2">Status</th>
                  <th className="text-left p-2">Owner</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-2">ESC-001</td>
                  <td className="p-2">Acme Corp</td>
                  <td className="p-2"><span className="bg-red-100 text-red-800 px-2 py-1 rounded">Critical</span></td>
                  <td className="p-2">2h remaining</td>
                  <td className="p-2">In Progress</td>
                  <td className="p-2">J. Chen</td>
                </tr>
                <tr className="border-b">
                  <td className="p-2">ESC-002</td>
                  <td className="p-2">Globex Inc</td>
                  <td className="p-2"><span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded">High</span></td>
                  <td className="p-2">8h remaining</td>
                  <td className="p-2">Assigned</td>
                  <td className="p-2">M. Rodriguez</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground">SLA: Critical 4h | High 8h | Medium 24h | Low 72h</p>
        </div>
      </Panel>
    </ConsolePage>
  );
}