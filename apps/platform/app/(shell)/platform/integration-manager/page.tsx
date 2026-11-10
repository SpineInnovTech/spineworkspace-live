import { redirect } from "next/navigation";

/** Legacy entry point retained for links from other SpineWorkspace surfaces. */
export default function IntegrationManagerPage() {
  redirect("/integrate");
}
