import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Customers · Service · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="service" viewId="customers" />;
}
