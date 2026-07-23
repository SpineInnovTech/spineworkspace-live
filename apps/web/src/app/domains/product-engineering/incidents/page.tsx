import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Incidents · Product Engineering · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="product-engineering" viewId="incidents" />;
}
