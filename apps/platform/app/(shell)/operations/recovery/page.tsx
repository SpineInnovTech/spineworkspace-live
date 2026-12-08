import { ConsolePage, ModuleUnbound } from "@/components/console/module-page";

export const metadata = {
  title: "Backup & Recovery — SpineWorkspace Platform",
};

/**
 * Backup & Recovery: proposed management view with no bound contract yet.
 * It states the contract it needs and shows nothing else; see docs/operations/platform-management-coverage.md.
 */
export default function Page() {
  return (
    <ConsolePage
      route="/operations/recovery"
      title="Data Operations"
      description="Backups, restore drills, retention, residency and deletion receipts with declared/observed/executed separation."
      linkCurrent
    >
      <div data-uxpilot-frame="OPS-DAT-001">
        <ModuleUnbound route="/operations/recovery" />
      </div>
    </ConsolePage>
  );
}
