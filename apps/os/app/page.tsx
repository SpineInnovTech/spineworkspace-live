import { redirect } from "next/navigation"

// OS root: redirect to personal home
export default function OSRoot() {
  redirect("/home")
}
