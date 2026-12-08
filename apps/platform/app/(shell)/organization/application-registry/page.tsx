import { ApplicationRegistry } from "@/components/access/application-registry";
import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

export const metadata = { title: "Application Registry | SpineWorkspace Platform" };

export default async function ApplicationRegistryPage() {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;

  return <ApplicationRegistry registry={{ state: "unbound" }} />;
}
