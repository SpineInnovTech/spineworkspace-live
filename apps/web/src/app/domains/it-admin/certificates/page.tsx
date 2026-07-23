import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Certificates · It Admin · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="it-admin" viewId="certificates" />;
}
