import {
  AppWindow, ArrowRight, BookOpen, Bot, Check, Circle, CircleCheck, CircleDot,
  Database, Fingerprint, Network, Plug, Scale, ShieldCheck, SlidersHorizontal, Workflow,
} from "lucide-react";
import Link from "@/components/marketing-link";
import { ProductFrame } from "@/components/product-frame";
import { APEX_HOME_COPY } from "@/lib/route-content";
import { platformReadinessSignInUrl } from "@/lib/site-links";

const width = "mx-auto max-w-7xl px-4 sm:px-6";
const title = "text-3xl font-bold tracking-tight text-[#0b1b3a]";
const primary = "inline-flex min-h-11 items-center gap-2 rounded-md bg-[#1d4ed8] px-5 font-medium text-white hover:bg-blue-800";
const secondary = "inline-flex min-h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-5 font-medium text-[#0b1b3a] hover:bg-slate-50";
const principle = "Context you own. AI you rent. Approval in between.";

const capabilities = [
  { title: "Platform Console", text: "Manage integrations, capabilities and operations.", href: "/platform/operations", Icon: SlidersHorizontal },
  { title: "Agentic Home", text: "A role-aware Twin with business context and governed proposals.", href: "/platform/twin", Icon: Bot },
  { title: "Adaptive Spine", text: "Bring permitted records and relationships into shared business context.", href: "/platform/spine-fabric", Icon: Database },
  { title: "MCP Registry", text: "Discover capabilities for supported and authorized hosts.", href: "/developers/mcp", Icon: Network },
  { title: "Knowledge & continuity", text: "Carry authorized context, provenance and decisions across handoffs.", href: "/platform/memory-continuity", Icon: BookOpen },
  { title: "Governance & Hermes", text: "Keep approval, execution and independent readback distinct.", href: "/platform/governance", Icon: Scale },
];

const layers = [
  { title: "Connected systems", entries: [[Plug, "CRM, email & calendar"], [Plug, "Support & finance"], [Plug, "Docs & engineering"]] },
  { title: "Spine Intelligence Platform", entries: [[Database, "Adaptive Spine & shared context"], [BookOpen, "Knowledge, memory & continuity"], [Bot, "Twin"], [Scale, "Governed actions"]] },
  { title: "Consumers", entries: [[AppWindow, "Human applications"], [Bot, "AI hosts via MCP"], [Workflow, "Agents & workflows"]] },
] as const;

const approvalSteps = [
  [CircleCheck, "Plan frozen & integrity verified", "text-emerald-700"],
  [CircleCheck, "Policy check passed", "text-emerald-700"],
  [CircleDot, "Awaiting human approval", "text-blue-700"],
  [Circle, "Provider execution, readback and reconciliation", "text-slate-500"],
] as const;

function ApprovalPreview() {
  return (
    <figure aria-labelledby="mkt-approval-preview" className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <figcaption id="mkt-approval-preview" className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-600">
        <span className="flex items-center gap-1.5" aria-hidden="true"><span className="size-2.5 rounded-full bg-slate-300" /><span className="size-2.5 rounded-full bg-slate-300" /><span className="size-2.5 rounded-full bg-slate-300" /></span>
        <span>Platform Console · Approvals</span>
        <span className="ml-auto">Illustration · not a live account</span>
      </figcaption>
      <div className="space-y-3 p-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#0b1b3a]">Proposed action</p>
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] text-amber-900">Awaiting approval</span>
        </div>
        <div className="rounded-lg border border-slate-200 p-3">
          <p className="font-medium text-[#0b1b3a]">Reassign 3 at-risk renewals</p>
          <p className="mt-0.5 text-slate-600">Twin · example account update · 3 records</p>
        </div>
        <ol className="space-y-1.5">
          {approvalSteps.map(([Icon, label, color]) => (
            <li key={label} className="flex items-center gap-2"><Icon aria-hidden="true" className={`size-3.5 shrink-0 ${color}`} />{label}</li>
          ))}
        </ol>
        <div className="flex gap-2" aria-hidden="true">
          <span className="inline-flex h-7 items-center rounded bg-[#1d4ed8] px-3 text-white">Approve</span>
          <span className="inline-flex h-7 items-center rounded border border-slate-200 px-3">Reject</span>
        </div>
      </div>
    </figure>
  );
}

/** MKT-HOME-001: compose the approved frame using app components and real public destinations. */
export function UxPilotHome() {
  const readinessSignIn = platformReadinessSignInUrl();
  return (
    <ProductFrame>
      <div className="bg-white text-slate-700" data-uxpilot-frame="MKT-HOME-001">
        <section id="hero" className="border-b border-slate-200 bg-linear-to-b from-slate-50 to-white">
          <div className={`${width} grid items-center gap-10 pb-14 pt-16 lg:grid-cols-2`}>
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-blue-800">
                <ShieldCheck className="size-3.5" aria-hidden="true" /> Governed intelligence platform
              </p>
              <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-[#0b1b3a] md:text-5xl">{APEX_HOME_COPY.headline}</h1>
              <p className="mt-4 max-w-xl text-lg text-slate-600">{APEX_HOME_COPY.intro}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/get-started" className={primary}>Get Started</Link>
                <Link href="/platform" className={secondary}>Explore the Platform <ArrowRight className="size-4" aria-hidden="true" /></Link>
              </div>
              <p className="mt-4 text-[13px] text-slate-600">{principle}</p>
              {readinessSignIn ? <a href={readinessSignIn} referrerPolicy="no-referrer" className="inline-flex min-h-11 items-center text-sm font-medium text-blue-800 underline underline-offset-4">Sign in to check workspace readiness</a> : null}
            </div>
            <ApprovalPreview />
          </div>
        </section>

        <section id="platform" className={`${width} py-16`}>
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold text-blue-800">The headless platform</p>
            <h2 className={`${title} mt-1`}>Your systems stay systems of record. Spine connects them.</h2>
            <p className="mt-3 text-slate-600">Spine brings permitted information from your tools into shared business context for people and authorized AI.</p>
          </div>
          <div className="mt-9 grid gap-3 md:grid-cols-[1fr_auto_1.1fr_auto_1fr]">
            {layers.map(({ title: label, entries }, i) => (
              <div key={label} className="contents">
                {i > 0 ? <span className="hidden items-center text-slate-400 md:flex" aria-hidden="true"><ArrowRight className="size-4" /></span> : null}
                <div className={`rounded-xl border p-5 ${i === 1 ? "border-[#0b1b3a] bg-[#0b1b3a] text-slate-100" : "border-slate-200 bg-slate-50"}`}>
                  <h3 className={`text-[11px] font-semibold uppercase tracking-wider ${i === 1 ? "text-sky-200" : "text-slate-600"}`}>{label}</h3>
                  <ul className="mt-3 space-y-2 text-[13px]">
                    {entries.map(([Icon, entry]) => <li className="flex items-center gap-2" key={entry}><Icon className={`size-4 shrink-0 ${i === 1 ? "text-sky-200" : "text-slate-500"}`} aria-hidden="true" />{entry}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="capabilities" className="border-y border-slate-200 bg-slate-50">
          <div className={`${width} py-16`}>
            <h2 className={`${title} max-w-2xl`}>Everything you need to run governed intelligence</h2>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map(({ title: label, text, href, Icon }) => (
                <article key={label} className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-700"><Icon className="size-4" aria-hidden="true" /></span>
                  <h3 className="mt-3 font-semibold text-[#0b1b3a]"><Link href={href} className="underline-offset-4 hover:underline">{label}</Link></h3>
                  <p className="mt-1 text-[13px] text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="positioning" className={`${width} py-16`}>
          <h2 className={`${title} text-center md:text-4xl`}>{principle}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              ["Context you own", "Your systems stay authoritative. Access to the context they contribute is scoped to your organization."],
              ["AI you rent", "Supported models and AI hosts work only with the context and tools they are authorized to use."],
              ["Approval in between", "An authorized person approves consequential work. Execution and verification are separate steps."],
            ].map(([label, text]) => (
              <div key={label} className="border-t-2 border-blue-700 pt-4">
                <h3 className="font-semibold text-[#0b1b3a]">{label}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="trust" className="bg-[#0b1b3a] text-white">
          <div className={`${width} grid gap-10 py-16 lg:grid-cols-3`}>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Trust, designed in.</h2>
              <p className="mt-3 text-slate-300">See how identity, access and governed actions fit together.</p>
              <Link href="/security" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm text-sky-200 underline underline-offset-4">Explore security <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </div>
            <ul className="grid gap-x-8 gap-y-4 self-center text-sm sm:grid-cols-2 lg:col-span-2">
              {([[ShieldCheck, "Tenant isolation"], [Fingerprint, "Identity and access"], [Scale, "Human approval"], [Network, "Data provenance"], [BookOpen, "Audit trail"], [Check, "Provider readback"]] as const).map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-3"><Icon className="size-4 text-sky-200" aria-hidden="true" />{label}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="cta" className={`${width} py-16 text-center`}>
          <h2 className={title}>Humans stay in control.</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/get-started" className={primary}>Get Started</Link>
            <Link href="/docs" className={secondary}>Explore Documentation</Link>
            <Link href="/contact" className="inline-flex min-h-11 items-center rounded-md px-5 font-medium text-blue-800 hover:bg-blue-50">Contact Sales</Link>
          </div>
        </section>
      </div>
    </ProductFrame>
  );
}
