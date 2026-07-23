import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Metrics · Revops · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="revops" viewId="metrics" />;
}
