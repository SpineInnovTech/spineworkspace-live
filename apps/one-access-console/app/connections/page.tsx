import { redirect } from "next/navigation";
import { platformEntry } from "../../lib/platform-entry";
export const dynamic = "force-dynamic";
export default function EntryPage() {
  const destination = platformEntry(
    "connections",
    process.env.PLATFORM_APP_URL,
    process.env.NODE_ENV === "production"
  );
  if (destination) redirect(destination);
  return (
    <main className="mx-auto max-w-xl p-8">
      <h1 className="text-xl font-semibold">Platform entry unavailable</h1>
      <p className="mt-4">
        The authenticated Platform Console address has not been configured. Ask your administrator
        to configure this entry point.
      </p>
      <p className="mt-3">
        No connection or access grant has been created, changed or revoked here.
      </p>
    </main>
  );
}
