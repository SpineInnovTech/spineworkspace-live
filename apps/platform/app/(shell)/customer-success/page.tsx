import { redirectToDomainWorkbench } from "@/lib/domain-workbench-redirect";

/** Domain workbench. Isolated from the Platform console. */
export default function CustomerSuccessLandingPage() {
  redirectToDomainWorkbench();
}
