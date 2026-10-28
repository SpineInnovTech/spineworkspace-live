import { redirect } from "next/navigation";

/** Marketing owns the public site; the app root enters the guarded workspace. */
export default function Home() {
  redirect("/workspace/my-work");
}
