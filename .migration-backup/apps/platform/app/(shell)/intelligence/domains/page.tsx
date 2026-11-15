import { ConsolePage } from "@/components/console/module-page";
import { DomainRoles } from "@/components/access/domain-roles";
export default function DomainIntelligencePage() {
  return (
    <ConsolePage
      route="/intelligence/domains"
      binding="bound"
      description="Review current domain access and manage member roles."
    >
      <DomainRoles />
    </ConsolePage>
  );
}
