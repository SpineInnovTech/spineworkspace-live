import { redirect } from "next/navigation";
import { canonicalProductPath } from "@spineworkspace/workbench-config";
export default async function ActivationComplete({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
 const query = await searchParams;
 redirect(`/onboarding/ready?next=${encodeURIComponent(canonicalProductPath(query.next) ?? "/work")}`);
}
