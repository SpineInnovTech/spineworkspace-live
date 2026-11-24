import { ConsolePage } from "@/components/console/module-page";
import { Banner, Panel } from "@spineworkspace/design-system/primitives";

export const dynamic = "force-dynamic";

export default function ImplementationTrackingPage() {
  return (
    <ConsolePage
      route="/technical-operations/implementation"
      title="Implementation Tracking"
      description="Technical implementation milestones, resource allocation, timeline tracking"
    >
      <Banner variant="info" title="Implementation Tracking — Contract Pending">
        This page requires the <code>implementation-tracking</code> read contract. Currently showing mock structure.
        Connect to authenticated Gateway when contract is published.
      </Banner>
      <Panel title="Implementation Tracker" description="Technical implementation milestones, resource allocation, timeline tracking">
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Project</th>
                  <th className="text-left p-2">Account</th>
                  <th className="text-left p-2">Phase</th>
                  <th className="text-left p-2">Progress</th>
                  <th className="text-left p-2">Target</th>
                  <th className="text-left p-2">Owner</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-2">HubSpot Integration</td>
                  <td className="p-2">Acme Corp</td>
                  <td className="p-2">Configuration</td>
                  <td className="p-2"><div className="w-32 bg-gray-200 rounded-full h-2"><div className="bg-blue-600 h-2 rounded-full" style={{width: "65%"}} /></div></td>
                  <td className="p-2">2025-02-15</td>
                  <td className="p-2">J. Chen</td>
                </tr>
                <tr className="border-b">
                  <td className="p-2">Data Migration</td>
                  <td className="p-2">Globex Inc</td>
                  <td className="p-2">Testing</td>
                  <td className="p-2"><div className="w-32 bg-gray-200 rounded-full h-2"><div className="bg-green-600 h-2 rounded-full" style={{width: "90%"}} /></div></td>
                  <td className="p-2">2025-01-30</td>
                  <td className="p-2">M. Rodriguez</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground">Phases: Planning → Configuration → Testing → Go-Live</p>
        </div>
      </Panel>
    </ConsolePage>
  );
}