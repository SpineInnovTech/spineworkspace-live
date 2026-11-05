import { ASSET_TYPES, AssetTypeBadge, Panel } from "@spineworkspace/design-system";
import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

const responsibility: Record<(typeof ASSET_TYPES)[number], string> = {
  connector: "Access to an external provider or account",
  plugin: "Packaged extension or integration functionality",
  "mcp-server": "Protocol endpoint exposing tools, resources, prompts",
  tool: "Executable operation with a typed contract",
  skill: "Instructions or methodology used by AI",
  capability: "Governed business operation assembled from eligible assets",
  agent: "Specialist intelligence that plans or performs bounded work",
  "memory-provider": "Approved memory storage and retrieval adapter",
};

/**
 * Capability Manager — the semantic unification layer. One capability system,
 * eight asset types. The list itself needs the capability-fabric contract.
 */
export default function CapabilityManagerPage() {
  return (
    <ConsolePage route="/capabilities" description="One capability system, eight asset types.">
      <ModuleUnbound
        route="/capabilities"
        extra={
          <Panel title="Asset types" description="Each type has one responsibility and one badge.">
            <ul className="flex flex-col divide-y divide-border">
              {ASSET_TYPES.map((t) => (
                <li key={t} className="flex items-center gap-3 py-2 text-xs">
                  <span className="w-36 shrink-0">
                    <AssetTypeBadge type={t} />
                  </span>
                  <span className="text-muted-foreground">{responsibility[t]}</span>
                </li>
              ))}
            </ul>
          </Panel>
        }
      />
    </ConsolePage>
  );
}
