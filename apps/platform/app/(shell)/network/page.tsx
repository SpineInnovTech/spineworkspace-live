import { PageHeader, PlatformBadge } from "@spineworkspace/design-system";
import { connectors, connectorTotal, originLabel } from "@/lib/data";
import { NetworkCatalog } from "@/components/network/network-catalog";

export const metadata = {
  title: "Network — SpineWorkspace Platform",
};

export default function NetworkPage() {
  const connected = connectors.filter((connector) => connector.state === "connected").length;

  return (
    <div className="flex flex-col gap-6 pb-8">
      <PageHeader
        breadcrumb="Workspace"
        title="Network"
        description={`${connected} active of ${connectorTotal} catalog connectors. Connect, manage, or build private definitions.`}
      />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 lg:px-6">
        <div className="flex flex-wrap gap-2" aria-label="Connector origin legend">
          {(Object.entries(originLabel) as [keyof typeof originLabel, string][]).map(([key, label]) => (
            <PlatformBadge key={key} tone={key === "iw_direct" ? "primary" : key === "host_delegated" ? "success" : "neutral"}>
              {label}
            </PlatformBadge>
          ))}
        </div>
        <NetworkCatalog />
      </div>
    </div>
  );
}
