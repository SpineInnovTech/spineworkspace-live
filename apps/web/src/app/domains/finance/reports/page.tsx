import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Reports · Finance · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="finance" viewId="reports" />;
}
