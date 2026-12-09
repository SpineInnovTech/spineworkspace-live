import { redirectToWorkbench } from "@/lib/server/workbench-redirect";

/** Communications lives in the Workbench, not the Platform Console. */
export default function Page() {
  redirectToWorkbench("/workspace/communications");
}
