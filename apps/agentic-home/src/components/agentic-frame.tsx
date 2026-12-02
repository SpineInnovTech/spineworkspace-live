import type { ReactNode } from "react";
import Link from "next/link";
import { workbenchHref } from "@/lib/app-origins";

const NAV = [
  { href: "/", label: "Chats" },
  { href: "/agents", label: "Agents" },
  { href: "/models", label: "Models & Routing" },
  { href: "/tools", label: "Prompts & Tools" },
  { href: "/skills", label: "Skills" },
  { href: "/memory", label: "Living Knowledge" },
  { href: "/triage", label: "Triage" },
] as const;

/** Shared Agentic Home chrome. Conversational work stays on this app, not the Platform rail. */
export function AgenticFrame({
  title,
  contract,
  children,
}: {
  title: string;
  contract: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-[13px] text-slate-800">
      <header className="flex h-12 items-center gap-2 border-b border-slate-200 bg-white px-3">
        <span className="flex size-6 items-center justify-center rounded bg-[#0B1B3A] text-[11px] font-bold text-sky-200" aria-hidden="true">
          S
        </span>
        <span className="font-semibold text-[#0B1B3A]">Spine</span>
        <span className="text-slate-300" aria-hidden="true">/</span>
        <span className="font-medium text-[#0B1B3A]">Agentic Home</span>
      </header>
      <div className="flex">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white p-2 lg:block" aria-label="Agentic Home">
          <a
            href={workbenchHref("/workspace/twin")}
            className="flex h-8 items-center justify-center rounded-md bg-[#1D4ED8] text-white"
          >
            Open Twin in the Workbench
          </a>
          <ul className="mt-3">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex h-8 items-center rounded px-2 text-slate-700 hover:bg-slate-100">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
        <main className="min-w-0 flex-1 p-4">
          <p className="text-[11px] text-slate-400">Agentic Home / {title}</p>
          <h1 className="text-xl font-semibold text-[#0B1B3A]">{title}</h1>
          <p className="mt-1 font-mono text-[11px] text-slate-500">{contract}</p>
          <div className="mt-4">{children}</div>
        </main>
      </div>
    </div>
  );
}
