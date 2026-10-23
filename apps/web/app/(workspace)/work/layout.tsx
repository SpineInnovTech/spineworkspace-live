import type { ReactNode } from "react";
import { Suspense } from "react";
import { WorkContextNavigation } from "./_components/work-context-navigation";
import { WorkModeBoundary } from "./_components/work-mode-boundary";
export default function WorkLayout({ children }: { children: ReactNode }) {
  return <><Suspense><WorkContextNavigation /></Suspense><Suspense><WorkModeBoundary>{children}</WorkModeBoundary></Suspense></>;
}
