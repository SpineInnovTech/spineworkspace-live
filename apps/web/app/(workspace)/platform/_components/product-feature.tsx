import { headers } from "next/headers";
import type { ProductFeature } from "@/lib/product-features";
import { readWorkspaceIdentity } from "@/lib/server/workspace-identity";
import { readEstateAccess } from "@/lib/server/estate-access";
import { ConnectedEcosystemView } from "@/components/iw/views/connected-ecosystem-view";
import { CapabilityManagerPanel } from "@/components/platform/capability-manager-panel";
import { HostEstatePanel } from "@/components/projections/host-estate-panel";
import { McpPoolPanel } from "@/components/platform/mcp-pool-panel";
import { ReadinessPanel } from "../activation/_components/readiness-data";
import { HostSetup } from "./host-setup";
import PlatformSectionView from "./platform-section";

export async function renderProductFeature(feature: ProductFeature) {
  if (feature.audience !== "member") {
    const incoming = new Headers(await headers());
    const identity = feature.audience === "admin" ? await readWorkspaceIdentity(incoming) : null;
    const operator = feature.audience === "operator" ? await readEstateAccess(incoming) : null;
    const allowed = feature.audience === "admin"
      ? identity?.status === 200 && Boolean(identity.user?.tenantId) && ["owner", "admin"].includes(identity.user?.membershipRole ?? "")
      : operator?.status === 200;
    if (!allowed) return <section className="p-6 space-y-3" role="alert"><h1 className="text-xl font-semibold">Access required</h1><p>{operator?.message ?? "An active organization owner or administrator membership is required."}</p></section>;
  }
  if (feature.renderer === "section") return <PlatformSectionView section={feature.section!} />;
  const panel = feature.renderer === "ecosystem" ? <ConnectedEcosystemView />
    : feature.renderer === "capabilities" ? <CapabilityManagerPanel />
    : feature.renderer === "hosts" ? <>{feature.path === "/platform/connected-ecosystem/hosts" ? <HostSetup /> : null}<HostEstatePanel /></>
    : feature.renderer === "readiness" ? <ReadinessPanel />
    : feature.renderer === "mcp" ? <McpPoolPanel />
    : <p role="status">This feature is currently unavailable.</p>;
  return <section className="p-6 space-y-4"><h1 className="text-xl font-semibold">{feature.title}</h1>{panel}</section>;
}
