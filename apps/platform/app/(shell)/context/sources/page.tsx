import { redirect } from "next/navigation";

/** No context-service source contract is bound. Context reports source evidence. */
export default function ContextSourcesPage() {
  redirect("/context");
}
