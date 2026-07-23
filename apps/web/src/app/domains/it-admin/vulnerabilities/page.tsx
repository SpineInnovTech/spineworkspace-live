import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Vulnerabilities · It Admin · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="it-admin" viewId="vulnerabilities" />;
}
