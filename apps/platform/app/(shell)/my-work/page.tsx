import { redirectToWorkbench } from "@/lib/server/workbench-redirect";

/** Personal work lives in the Workbench, not the Platform Console. */
export default function Page() {
  redirectToWorkbench("/workspace/my-work");
}
