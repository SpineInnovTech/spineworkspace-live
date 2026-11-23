import { redirect } from "next/navigation";

/** Provider connections are owned by Integration Manager. */
export default function ConnectionsPage() {
  redirect("/integrate?view=connections");
}

