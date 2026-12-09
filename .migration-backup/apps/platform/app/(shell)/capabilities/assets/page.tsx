import { SessionRecovery } from "@/components/shell/session-recovery";
import { ConsolePage } from "@/components/console/module-page";
import { CapabilityPanel } from "@/components/console/capability-panel";
import { CATALOG_COUNTS } from "@/lib/catalog/catalog-items";
import { boardScopeKey } from "@/lib/board-scope";
import { readCollection } from "@/lib/console-collection";
import { readPlugins } from "@/lib/server/console/plugins";
import { getViewer } from "@/lib/server/viewer";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) return <SessionRecovery />;
  const scope = boardScopeKey(viewer);
  const plugins = await readPlugins(viewer);
  const parsedPlugins =
    plugins.state === "ready"
      ? readCollection(plugins.payload, ["plugins", "items", "packages"])
      : null;
  return (
    <ConsolePage
      route="/capabilities/assets"
      title="Plugins, Skills & Accelerators"
      description={`spine-packages · ${CATALOG_COUNTS.capabilities} provisioned capabilities; plugin packages read from the Gateway.`}
      binding="bound"
    >
      <div data-uxpilot-frame="PLT-PKG-001" className="flex flex-col gap-5">
      <CapabilityPanel key={scope} scope={scope} mode="assets" />
      <section aria-labelledby="plugin-packages" className="mt-8 space-y-3">
        <h2
          id="plugin-packages"
          className="text-sm font-semibold uppercase tracking-wide text-muted-foreground"
        >
          Plugin packages (Gateway)
        </h2>
        {plugins.state !== "ready" ? (
          <p className="text-sm text-muted-foreground">
            {plugins.state === "denied"
              ? "The Gateway refused this read — either no session, or the route is not served."
              : plugins.state === "unbound"
                ? "The Gateway origin is not bound in this environment."
                : "The Gateway did not answer."}
          </p>
        ) : parsedPlugins && parsedPlugins.rows.length > 0 ? (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {parsedPlugins.rows.map((row) => (
              <li key={row.id} className="flex items-baseline justify-between gap-4 px-4 py-3">
                <span className="font-medium text-foreground">{row.id}</span>
                <span className="text-xs text-muted-foreground">{row.cells.join(" · ")}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            The endpoint answered without packages
            {parsedPlugins ? ` (payload shape: ${parsedPlugins.shape})` : ""}.
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Read from <span className="font-mono">/api/v1/plugins</span>. Install state and
          entitlement live in the Application Registry and the Gateway admission path, not here.
        </p>
      </section>
      </div>
    </ConsolePage>
  );
}
