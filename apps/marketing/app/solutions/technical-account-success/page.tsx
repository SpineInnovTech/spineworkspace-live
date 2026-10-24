import { redirect } from "next/navigation";
import { solutionEntryRedirect } from "@/lib/product-paths";
export default function LegacySolutionPage() { redirect(solutionEntryRedirect("/solutions/technical-account-success")!); }
