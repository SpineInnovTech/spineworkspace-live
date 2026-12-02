import { redirectToWorkbench } from "@/lib/server/workbench-redirect";

/** The Workbench lives in the Workbench, not the Platform Console. */
export default function Page() {
  redirectToWorkbench("/workspace");
}
