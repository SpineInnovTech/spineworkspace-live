import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Savings · Procurement · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="procurement" viewId="savings" />;
}
