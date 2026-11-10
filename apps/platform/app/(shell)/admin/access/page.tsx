import { redirect } from "next/navigation";

export default function LegacyPersonalAccessPage() {
  redirect("/account");
}
