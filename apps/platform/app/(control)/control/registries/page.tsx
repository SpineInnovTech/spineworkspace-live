import { Banner, PlatformBadge, StateSurface, unbound } from "@spineworkspace/design-system";
import { ConsolePage } from "@/components/console/module-page";

const REGISTRIES = [
  { id: "d1-001", path: "sql-migrations/d1/001", note: "D1 · no agent_type column" },
  { id: "pipeline-0003", path: "services/pipeline/migrations/0003", note: "D1 · the only copy with agent_type (single-valued)" },
  { id: "mcp-0003-0008", path: "services/mcp-connector/migrations/0003 + 0008", note: "D1 · two migrations, one table" },
];

/**
 * Registries — the three `agent_registry` copies, side by side, never summed.
 * No fleet total is shown until the owner picks the authoritative registry
 * and a counting convention.
 */
export default function RegistriesPage() {
  return (
    <ConsolePage route="/control/registries" description="Three agent_registry copies. None is read by the console.">
      <div className="flex flex-col gap-3">
        <Banner variant="warning" title="No fleet total">
          Owner decision pending: which registry is authoritative and how agents are counted.
          Until then each copy is shown separately and nothing is added up.
        </Banner>
        <div className="grid gap-3 lg:grid-cols-3">
          {REGISTRIES.map((r) => (
            <section key={r.id} className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-mono text-xs">{r.path}</p>
                <PlatformBadge variant="machine">D1</PlatformBadge>
              </div>
              <p className="text-[11px] text-muted-foreground">{r.note}</p>
              <StateSurface
                compact
                state={unbound<never>(r.path, "D1 is reachable only from the Workers that own it. A read contract per registry is required.")}
              >
                {() => null}
              </StateSurface>
            </section>
          ))}
        </div>
      </div>
    </ConsolePage>
  );
}
