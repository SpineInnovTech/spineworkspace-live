import { originLabel, connectorTotal } from "@/lib/data";
import { NetworkCatalog } from "@/components/network/network-catalog";
import { useConnectors } from "@/hooks/use-connectors";
import { connectors as staticConnectors } from "@/lib/data";

export const metadata = {
  title: "Network — IntegrateWise Platform",
};

// Wrapper component that adapts hook data to the NetworkCatalog's expected shape
export default function NetworkPage() {
  const { connectors, isLoading, error, total, connected, degraded, refetch } = useConnectors(
    staticConnectors as any
  );

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Network</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isLoading ? "Loading..." : `${connected} active`} of {total} in the catalog.{" "}
          <span className="text-muted-foreground/60">
            Connect to provision, Manage active connections, Build private definitions.
          </span>
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => refetch()}
          disabled={isLoading}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-50"
        >
          {isLoading ? "Refreshing..." : "Refresh Catalog"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Error loading connectors: {error.message}
          <button
            onClick={() => refetch()}
            className="ml-3 text-sm underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      )}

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

      {/* Pass real data to NetworkCatalog via global state */}
      <NetworkCatalog />
    </div>
  );
}
