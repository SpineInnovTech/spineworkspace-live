import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Today · Personal · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="personal" viewId="today" />;
}
