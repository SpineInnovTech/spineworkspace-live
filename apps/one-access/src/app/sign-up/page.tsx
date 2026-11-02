import { redirect } from "next/navigation";
import { workbenchAuthUrl, type AuthEntryParams } from "../../lib/workbench-auth-url";

export default async function SignUpPage({ searchParams }: { searchParams: Promise<AuthEntryParams> }) {
  redirect(workbenchAuthUrl("signup", await searchParams));
}
