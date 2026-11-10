import { redirect } from "next/navigation";

/** `/activation` is the canonical activation surface. */
export default function ActivationRootPage() {
  redirect("/activation");
}
