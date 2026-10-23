import { connectors, connectorTotal, originLabel } from "@/lib/data";
import { NetworkCatalog } from "@/components/network/network-catalog";

export const metadata = {
  title: "Network — SpineWorkspace Platform",
};

export default function NetworkPage() {
  const connected = connectors.filter((c) => c.state === "connected").length;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Network</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {connected} active of {connectorTotal} in the catalog.{" "}
          <span className="text-muted-foreground/60">
            Connect to provision, Manage active connections, Build private definitions.
          </span>
        </p>
      </div>

      {/* Origin legend — compact, secondary context */}
      <div className="flex flex-wrap gap-2">
        {(Object.entries(originLabel) as [keyof typeof originLabel, string][]).map(
          ([key, label]) => (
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
          )
        )}
      </div>

      <NetworkCatalog />
    </div>
  );
}
