import { isConsoleViewer, requireConsoleAdmin } from "@/lib/server/viewer";

/**
 * Organization Admin is admin-only even for reading (ADR-2026-12-02-01,
 * decision 4). The check runs before any page below this layout reads data.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await requireConsoleAdmin();
  if (!isConsoleViewer(access)) return access;
  return <>{children}</>;
}
