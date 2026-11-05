import { Banner } from "@spineworkspace/design-system";
import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export default function SpineFabricPage() {
  return (
    <ConsolePage route="/context" description="The single source of truth for business context.">
      <ModuleUnbound
        route="/context"
        extra={
          <Banner variant="policy" title="Memory is subordinate to Spine truth">
            A retrieved or generated item shows <span className="font-mono">provenance: retrieved</span>{" "}
            and cannot be promoted to canonical truth from this surface. The{" "}
            <span className="font-mono">spine.memory_*</span> family is dark and is never read.
          </Banner>
        }
      />
    </ConsolePage>
  );
}
