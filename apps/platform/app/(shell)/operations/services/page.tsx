import { ConsolePage } from "@/components/console/module-page";
import { SessionRecovery } from "@/components/shell/session-recovery";
import { getViewer } from "@/lib/server/viewer";
import {
  SERVICE_INVENTORY,
  serviceRows,
  summariseServices,
} from "@/lib/services/service-inventory";

export const metadata = {
  title: "Service Manager — SpineWorkspace Platform",
};

/**
 * Service Manager — the platform's service estate.
 *
 * Every value on this page comes from `service-inventory.generated.json`, which is built from the repository's
 * own wrangler configs and deployment ownership. Nothing here is a runtime observation: health, deployed
 * version, logs and metrics need `GET /api/v1/operations/services`, which does not exist yet, so the page states
 * "unverified" and offers no management action. Internal infrastructure detail, so administrators only.
 */

function tile(label: string, value: string, note: string) {
  return (
    <li key={label} className="rounded-lg border border-border bg-card p-3">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold text-foreground">{value}</p>
      <p className="text-[11px] text-muted-foreground">{note}</p>
    </li>
  );
}

export default async function ServiceManagerPage() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;

  const summary = summariseServices();
  const rows = serviceRows();

  if (viewer.profile !== "admin") {
    return (
      <ConsolePage
        route="/operations/services"
        title="Service Management — Registry"
        description="Declared services and observed Workers kept separate, with evidence level and observation time. Missing reads name their reason."
        linkCurrent
      >
        <div data-uxpilot-frame="PLT-SVC-001">
          <p className="max-w-3xl rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            Service Manager lists internal platform services, their runtime configuration and
            release status. It is available to platform administrators only; nothing about the
            infrastructure is shown here.
          </p>
        </div>
      </ConsolePage>
    );
  }

  return (
    <ConsolePage
      route="/operations/services"
      title="Service Management — Registry"
      description="Declared services and observed Workers kept separate, with evidence level and observation time. Missing reads name their reason."
      linkCurrent
    >
      <div data-uxpilot-frame="PLT-SVC-001" className="flex flex-col gap-4">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            tile("Services", String(summary.total), `${SERVICE_INVENTORY.schema}`),
            tile(
              "Release units",
              String(summary.releaseUnits),
              `${summary.outsideRelease} outside the release pipeline`
            ),
            tile("Runtime verification", "Unverified", "no service-health API is called"),
            tile("Deployment authority", "Bitbucket Pipelines", "the only release path"),
          ]}
        </ul>

        <p className="max-w-4xl rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          Generated from <code className="text-foreground">services/*/wrangler.toml</code>,
          deployment ownership and the MCP registry. Every row sits on the first rung of the
          availability ladder — declared → discovered → deployed → bound → authenticated →
          executable → verified — and health, deployed version, logs and metrics stay unverified
          until the Gateway serves{" "}
          <code className="text-foreground">GET /api/v1/operations/services</code>; this page will
          not guess them.
        </p>

        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[52rem] text-xs">
            <caption className="sr-only">
              Platform services, their source, environments, bindings and release status
            </caption>
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="h-9 px-3 font-medium">
                  Service
                </th>
                <th scope="col" className="h-9 px-3 font-medium">
                  Source
                </th>
                <th scope="col" className="h-9 px-3 font-medium">
                  Environments
                </th>
                <th scope="col" className="h-9 px-3 font-medium">
                  Bindings
                </th>
                <th scope="col" className="h-9 px-3 font-medium">
                  Release
                </th>
                <th scope="col" className="h-9 px-3 font-medium">
                  MCP registry
                </th>
                <th scope="col" className="h-9 px-3 font-medium">
                  Availability
                </th>
                <th scope="col" className="h-9 px-3 font-medium">
                  Runtime
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((service) => (
                <tr key={service.id} className="border-b border-border/60 last:border-b-0">
                  <th
                    scope="row"
                    className="px-3 py-2 text-left font-medium whitespace-nowrap text-foreground"
                  >
                    {service.worker}
                    <span className="block text-[10px] font-normal text-muted-foreground">
                      {service.id}
                    </span>
                  </th>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {service.source}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{service.environmentLabel}</td>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {service.bindingLabel}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {service.releaseUnit ? "Release unit" : "Outside release"}
                    <span className="block text-[10px] text-muted-foreground">
                      {service.ownershipNote}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                    {service.mcpRegistryState ?? "—"}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">Declared</td>
                  <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">Unverified</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Deploy, rollback, restart and log inspection are not offered here: each needs an
          authorized API behind it (Bitbucket Pipelines, the release pipeline, or telemetry), and a
          button that cannot act would misrepresent the platform.
        </p>
      </div>
    </ConsolePage>
  );
}
