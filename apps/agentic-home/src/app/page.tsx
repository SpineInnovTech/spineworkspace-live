import { workbenchHref } from "@/lib/app-origins";

const NAV = [
  {
    label: "Home",
    items: [
      { href: "#twin-home", label: "Twin Home" },
      { href: "#today", label: "Today" },
      { href: "#objectives", label: "Objectives" },
      { href: "#active-work", label: "Active Work" },
      { href: "#decisions", label: "Pending Decisions" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { href: "#agents", label: "Agents" },
      { href: "#models", label: "Models" },
    ],
  },
  {
    label: "Context",
    items: [
      { href: "#context", label: "Business Context" },
      { href: "#knowledge", label: "Knowledge" },
      { href: "#memory", label: "Memory" },
    ],
  },
  {
    label: "Execution",
    items: [
      { href: "#proposals", label: "Proposals" },
      { href: "#plans", label: "Execution Plans" },
      { href: "#readback", label: "Readback" },
    ],
  },
] as const;

const SURFACES = [
  { href: "/agents", label: "Agents" },
  { href: "/models", label: "Models & Routing" },
  { href: "/tools", label: "Prompts & Tools" },
  { href: "/skills", label: "Skills" },
  { href: "/memory", label: "Memory planes" },
  { href: "/triage", label: "Triage" },
] as const;

const OODA = [
  ["1 · Observe", "No session is bound."],
  ["2 · Orient", "No account scope is bound."],
  ["3 · Decide", "No decisions are waiting."],
  ["4 · Act", "Approval stays required. Nothing runs from this page."],
] as const;

/**
 * Twin Home shell from the UX Pilot frame cc465444.
 * The frame's names and counts are specimen copy and are not rendered.
 * Twin still opens in the Human Workbench until a signed-in session is bound here.
 */
export default function AgenticHomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[13px] text-slate-800">
      <header className="flex h-12 items-center gap-2 border-b border-slate-200 bg-white px-3">
        <span className="flex size-6 items-center justify-center rounded bg-[#0B1B3A] text-[11px] font-bold text-sky-200" aria-hidden="true">S</span>
        <span className="font-semibold text-[#0B1B3A]">Spine</span>
        <span className="text-slate-300" aria-hidden="true">/</span>
        <span className="font-medium text-[#0B1B3A]">Agentic Home</span>
      </header>
      <div className="flex">
        <aside className="hidden w-56 shrink-0 border-r border-slate-200 bg-white p-2 lg:block" aria-label="Agentic Home">
          <a href={workbenchHref("/workspace/twin")} className="flex h-8 items-center justify-center rounded-md bg-[#1D4ED8] text-white">
            Open Twin in the Workbench
          </a>
          <ul className="mt-2">
            {SURFACES.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="flex h-7 items-center rounded px-2 text-slate-700 hover:bg-slate-100">{item.label}</a>
              </li>
            ))}
          </ul>
          {NAV.map((group) => (
            <div key={group.label} className="mt-3">
              <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.label}</p>
              <ul>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} className="flex h-7 items-center rounded px-2 text-slate-600 hover:bg-slate-100">{item.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
        <main className="min-w-0 flex-1 p-4">
          <p className="text-[11px] text-slate-400">Home / Twin Home</p>
          <h1 id="twin-home" className="text-xl font-semibold text-[#0B1B3A]">Twin Home</h1>
          <p className="mt-2 max-w-2xl rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
            Not open yet. No organization, workspace, or Twin session is bound on this application.
          </p>
          <section aria-label="OODA" className="mt-4 grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-2 xl:grid-cols-4">
            {OODA.map(([title, body]) => (
              <div key={title} className="rounded-md border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
                <p className="mt-1 font-medium text-[#0B1B3A]">{body}</p>
              </div>
            ))}
          </section>
          <div className="mt-4 grid gap-4 xl:grid-cols-3">
            <section id="proposals" className="rounded-lg border border-slate-200 bg-white p-4 xl:col-span-2">
              <h2 className="font-semibold text-[#0B1B3A]">Proposed action</h2>
              <p className="mt-2 text-slate-500">No proposal is loaded. A plan is not frozen and nothing is sent for approval.</p>
            </section>
            <section id="objectives" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Current objectives</h2>
              <p className="mt-2 text-slate-500">No objectives are loaded.</p>
            </section>
            <section id="today" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Today</h2>
              <p className="mt-2 text-slate-500">No signals are loaded.</p>
            </section>
            <section id="active-work" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Active Work</h2>
              <p className="mt-2 text-slate-500">No work is in progress on this application.</p>
            </section>
            <section id="decisions" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Pending Decisions</h2>
              <p className="mt-2 text-slate-500">No decisions are waiting.</p>
            </section>
            <section id="agents" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Agents</h2>
              <p className="mt-2 text-slate-500">The agent registry is not bound.</p>
            </section>
            <section id="models" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Models</h2>
              <p className="mt-2 text-slate-500">No model is selected.</p>
            </section>
            <section id="context" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Business Context</h2>
              <p className="mt-2 text-slate-500">No business context is loaded.</p>
            </section>
            <section id="knowledge" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Knowledge</h2>
              <p className="mt-2 text-slate-500">No knowledge sources are loaded.</p>
            </section>
            <section id="memory" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Memory</h2>
              <p className="mt-2 text-slate-500">Organization, personal, and agentic memory are separate. None is loaded.</p>
            </section>
            <section id="plans" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Execution Plans</h2>
              <p className="mt-2 text-slate-500">No plan is loaded.</p>
            </section>
            <section id="readback" className="rounded-lg border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-[#0B1B3A]">Readback</h2>
              <p className="mt-2 text-slate-500">No execution result is loaded.</p>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
