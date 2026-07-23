import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Sla · Service · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="service" viewId="sla" />;
}
