import { redirect } from "next/navigation";

/** Connected hosts are owned by Integration Manager. */
export default function HostsPage() {
  redirect("/integrate/hosts");
}
