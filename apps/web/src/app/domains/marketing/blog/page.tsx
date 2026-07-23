import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Blog · Marketing · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="marketing" viewId="blog" />;
}
