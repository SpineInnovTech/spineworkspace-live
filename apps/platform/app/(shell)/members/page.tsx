import { redirect } from "next/navigation";

/** Membership is owned by Admin. The board surface does not invent a member list. */
export default function MembersPage() {
  redirect("/admin/members");
}
