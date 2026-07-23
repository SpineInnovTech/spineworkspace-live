import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Orders · Procurement · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="procurement" viewId="orders" />;
}
