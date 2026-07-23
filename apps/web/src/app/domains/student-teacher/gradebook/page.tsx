import { DomainRouteShell } from "@/components/l1/domains/domain-route-shell";

export const metadata = { title: "Gradebook · Student Teacher · IntegrateWise" };

export default function Page() {
  return <DomainRouteShell domainId="student-teacher" viewId="gradebook" />;
}
