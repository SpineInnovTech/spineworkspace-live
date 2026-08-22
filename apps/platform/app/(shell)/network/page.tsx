import { resolveActor } from "@/lib/server/session";
import { fetchConnectorRegistry, fetchDiscovery } from "@/lib/server/gateway";
import { NetworkCatalog } from "@/components/network/network-catalog";

export const metadata = {
  title: "Network — Spine Workspace",
};

const originLabels: Record<string, string> = {
  iw_direct: "IW Direct",
  host_delegated: "Host Delegated",
  host_composed: "Host Composed",
};

export default async function NetworkPage() {
  const actor = await resolveActor(new Request("http://localhost"));
  let connected = 0;
  let total = 0;

  if (actor) {
    const result = await fetchDiscovery(actor);
    if (result.ok) {
      connected = result.data.connectors.connected;
      total = result.data.connectors.available + result.data.connectors.connected + result.data.connectors.degraded;
    }
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Network</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {connected} active of {total} in the catalog.{" "}
          <span className="text-muted-foreground/60">
            Connect to provision, Manage active connections, Build private definitions.
          </span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(originLabels).map(([key, label]) => (
          <span
            key={key}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
          >
            <span
              className={`size-1.5 shrink-0 rounded-full ${
                key === "iw_direct"
                  ? "bg-primary"
                  : key === "host_delegated"
                    ? "bg-success"
                    : "bg-muted-foreground"
              }`}
              aria-hidden
            />
            {label}
          </span>
        ))}
      </div>

      <NetworkCatalog />
    </div>
  );
}
