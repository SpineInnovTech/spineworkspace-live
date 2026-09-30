import type { ReactNode } from "react";
import { IAAppShell } from "@/components/shell/ia-app-shell";

interface WorkbenchLayoutProps {
  children: ReactNode;
}

export const metadata = {
  title: {
    template: "%s | SpineWorkspace Workbench",
    default: "SpineWorkspace Workbench",
  },
  description: "Unified workbench for role-based work, communication, and knowledge",
};

export default function WorkbenchLayout({ children }: WorkbenchLayoutProps) {
  return <IAAppShell>{children}</IAAppShell>;
}
