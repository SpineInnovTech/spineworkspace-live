import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Home · Personal · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="personal" viewId="home" />;
}
