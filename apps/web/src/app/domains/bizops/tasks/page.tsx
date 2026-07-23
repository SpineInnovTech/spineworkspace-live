import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Tasks · Bizops · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="bizops" viewId="tasks" />;
}
