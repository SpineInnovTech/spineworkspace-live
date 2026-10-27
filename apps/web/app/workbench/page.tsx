import { redirect } from "next/navigation";

export default async function WorkbenchRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ surface?: string; role?: string; domain?: string }>;
}) {
  const params = await searchParams;
  const search = new URLSearchParams(params as Record<string, string>).toString();
  redirect(`/workspace/workbench${search ? `?${search}` : ""}`);
}
