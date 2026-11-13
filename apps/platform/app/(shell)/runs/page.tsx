import { redirect } from "next/navigation";

/** Pipeline runs are owned by Pipelines. */
export default function RunsPage() {
  redirect("/pipelines/runs");
}
