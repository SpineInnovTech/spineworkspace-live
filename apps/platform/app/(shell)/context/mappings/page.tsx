import { redirect } from "next/navigation";

/** No context-service mapping contract is bound. Configure owns provider classifications. */
export default function ContextMappingsPage() {
  redirect("/configure/mappings");
}
