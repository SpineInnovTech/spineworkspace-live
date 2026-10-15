"use client";

/**
 * Customer Success — Today View
 * Replicates the Blueprint Model for Account Success (Shell 1).
 */

import { useRouter } from "next/navigation";
import { AccountSuccessShell } from "@/components/workbench/blueprint/shells/account-success-shell";

export function CSTodayView() {
  const router = useRouter();

  return (
    <div className="w-full h-full overflow-y-auto" data-testid="cs-today-view">
      <AccountSuccessShell
        onOpenCanvasForAccount={(acc) => router.push(`/workspace?mode=canvas&account=${encodeURIComponent(acc)}`)}
        onOpenTwinAction={(prompt) => router.push(`/workspace?mode=twin&prompt=${encodeURIComponent(prompt)}`)}
      />
    </div>
  );
}

export default CSTodayView;
