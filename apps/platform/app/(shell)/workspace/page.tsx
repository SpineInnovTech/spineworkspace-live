import { redirect } from "next/navigation";

/**
 * Retired from the console: this is Workbench runtime, not platform management.
 * Redirects to the Workbench when its origin is configured, otherwise home.
 */
export default function Page() {
  redirect(process.env.NEXT_PUBLIC_WORKBENCH_URL ?? "/");
}
