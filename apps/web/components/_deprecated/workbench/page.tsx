import type { Metadata } from "next";
import { CustomerZeroWorkbench } from "@/components/customer-zero/customer-zero-workbench";
import { AppShell } from "@/components/app-shell";

export const metadata: Metadata = {
  title: "Customer Zero Workbench | SpineWorkspace",
  description:
    "The SpineWorkspace operating control board for continuity-backed decisions and governed execution.",
};

export default function WorkbenchPage() {
  return (
    <AppShell>
      <CustomerZeroWorkbench />
    </AppShell>
  );
}
