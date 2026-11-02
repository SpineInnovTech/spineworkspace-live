import { redirect } from "next/navigation";
import { workbenchAuthUrl, type AuthEntryParams } from "../../lib/workbench-auth-url";

export default async function SignInPage({ searchParams }: { searchParams: Promise<AuthEntryParams> }) {
  redirect(workbenchAuthUrl("login", await searchParams));
}
