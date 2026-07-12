import type { ReactNode } from "react";
import { cn } from "@/components/ui/utils";

export interface ShellProps {
  children: ReactNode;
  sidebar?: ReactNode;
  header?: ReactNode;
  className?: string;
  contentClassName?: string;
}

export function Shell({
  children,
  sidebar,
  header,
  className,
  contentClassName,
}: ShellProps) {
  return (
    <div className={cn("flex h-screen w-full", className)}>
      {sidebar ? (
        <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[#d8d0c0] bg-white">
          {sidebar}
        </aside>
      ) : null}

      <div className="flex h-full min-w-0 flex-1 flex-col">
        {header ? (
          <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#d8d0c0] bg-white px-4">
            {header}
          </header>
        ) : null}

        <main
          className={cn(
            "min-h-0 flex-1 overflow-auto bg-[#f4f0e8]",
            contentClassName
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
