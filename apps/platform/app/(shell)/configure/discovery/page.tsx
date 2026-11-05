import { Banner } from "@spineworkspace/design-system";
import { DiscoveryFindings } from "@/components/configure/discovery-findings";
import { ConsolePage } from "@/components/console/module-page";

export default function ConfigureDiscoveryPage() {
  return (
    <ConsolePage route="/configure/discovery">
      <div className="flex flex-col gap-3">
        <Banner variant="policy" title="Agent findings are proposals">
          Discovery agents prepare configuration; humans approve material changes. Agent output
          renders here as a diff with approve / deny once the discovery-proposal contract is bound
          — never as applied state.
        </Banner>
        <DiscoveryFindings />
      </div>
    </ConsolePage>
  );
}
