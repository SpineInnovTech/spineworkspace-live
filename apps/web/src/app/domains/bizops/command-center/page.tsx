import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Command Center · Bizops · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="bizops" viewId="command-center" />;
}
