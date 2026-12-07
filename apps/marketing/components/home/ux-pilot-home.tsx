import Link from "@/components/marketing-link";
import { ProductFrame } from "@/components/product-frame";
import { APEX_HOME_COPY } from "@/lib/route-content";

const features = [
  ["Contextual business memory", "Connected records, relationships, signals, and evidence from the systems you already run."],
  ["Adaptive Workbench", "The current state, what changes, evidence, and the next action for the person doing the work."],
  ["Your Twin", "One role-aware partner that prepares and coordinates inside your authority."],
  ["Governed execution", "A proposal, named target, evidence, human approval, then action."],
  ["Reconciled outcomes", "The source system confirms the result. The draft is not the record."],
  ["Continuity", "Decisions, owners, and next commitments stay attached to the work."],
];

/** Marketing homepage from the 1 Dec UX Pilot export. Example cards are illustrations, not customer records. */
export function UxPilotHome() {
  return (
    <ProductFrame>
      <div className="bg-[#F6F4EF] text-[#141414]">

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <p className="text-sm font-medium uppercase tracking-wide text-neutral-600">{APEX_HOME_COPY.company}</p>
          <h1 className="mt-3 max-w-xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{APEX_HOME_COPY.headline}</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-neutral-600">{APEX_HOME_COPY.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Link href="/platform" className="inline-flex min-h-11 items-center rounded-full bg-[#2450F5] px-4 font-medium text-white">Explore Spine Platform</Link>
            <Link href="/product" className="inline-flex min-h-11 items-center rounded-full border border-black/10 bg-white px-4">Explore Spine Workspace</Link>
          </div>
        </div>
        <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm">
          <p className="text-xs text-neutral-500">Illustration · not a live account</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-xl bg-[#F3F1EB] p-4">
              <p className="text-sm font-medium">Operating review</p>
              <p className="mt-2 text-xs text-neutral-600">Goals, risk, and the next commitment stay in one picture. The tools keep the record.</p>
            </div>
            <div className="rounded-xl bg-[#111827] p-4 text-white">
              <p className="text-xs text-sky-200">Your Twin</p>
              <p className="mt-2 text-sm">Three changes need a decision. Nothing writes back until a person approves.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#111318] text-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="max-w-xl text-4xl font-semibold tracking-tight">Business context is the foundation. Work is the outcome.</h2>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {["Systems feed Spine Fabric", "Context is assembled, in order, with evidence", "Your Twin prepares inside your authority"].map((item) => (
              <div key={item} className="rounded-xl border border-white/10 p-4 text-sm text-neutral-200">{item}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-3xl font-semibold tracking-tight">Let humans and AI share the work, not the authority.</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium">You keep</p>
            <ul className="mt-3 space-y-2 text-sm text-neutral-700">
              <li>The systems of record</li>
              <li>Exceptions and judgment</li>
              <li>Consequential decisions</li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium">Your Twin takes</p>
            <ul className="mt-3 space-y-2 text-sm text-neutral-700">
              <li>Current gathering</li>
              <li>Repetitive coordination</li>
              <li>Structured preparation</li>
            </ul>
          </div>
        </div>
        <p className="mt-6 rounded-xl bg-[#111318] px-4 py-3 text-sm text-white">Consequential actions wait for the person who has authority.</p>
      </section>

      <section className="border-y border-black/5 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-semibold tracking-tight">The features of SpineWorkspace.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([title, body]) => (
              <article key={title} className="rounded-2xl border border-black/10 p-5">
                <h3 className="font-medium">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-600">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="max-w-3xl text-4xl font-semibold tracking-tight">Same Spine. Different work. The tools keep the record. The Workbench shows the work. Your Twin prepares. You decide.</h2>
        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <Link href="/demo" className="rounded-full bg-[#2450F5] px-4 py-2.5 font-medium text-white">Book a Demo</Link>
          <Link href="/how-it-works" className="rounded-full border border-black/10 px-4 py-2.5">See this workflow</Link>
          <Link href="/get-started" className="px-4 py-2.5">Activate Workspace</Link>
        </div>
      </section>

      </div>
    </ProductFrame>
  );
}
