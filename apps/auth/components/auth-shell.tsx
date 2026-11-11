import type { ReactNode } from "react";
import { OneAccessMark } from "@spineworkspace/one-access-ui";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-background px-4 py-3 lg:px-6">
        <a href="/" aria-label="SpineWorkspace sign-in"><OneAccessMark /></a>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
