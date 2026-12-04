import Link from "next/link";

const nav = [
  ["Product", "/product"],
  ["Domains", "/solutions"],
  ["How it works", "/how-it-works"],
  ["Governance", "/security"],
  ["Demo", "/demo"],
];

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
    <div className="bg-[#F6F4EF] text-[#141414]">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-[#F6F4EF]/95">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
          <Link href="/" className="text-sm font-semibold">SpineWorkspace</Link>
          <nav className="hidden items-center gap-5 text-sm text-neutral-600 md:flex" aria-label="Marketing">
            {nav.map(([label, href]) => (
              <Link key={label} href={href} className="hover:text-black">{label}</Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <Link href="/get-started" className="hidden rounded-full px-3 py-2 text-neutral-700 sm:inline">Activate Workspace</Link>
            <Link href="/demo" className="rounded-full bg-[#2450F5] px-4 py-2 font-medium text-white">Book a Demo</Link>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">SpineWorkspace</p>
          <h1 className="mt-3 max-w-xl text-5xl font-semibold leading-[1.05] tracking-tight">Work from the context your business already has.</h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-neutral-600">Connected systems stay the systems of record. Spine keeps the shared context, the Twin prepares the next action, and a person decides.</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Link href="/demo" className="rounded-full bg-[#2450F5] px-4 py-2.5 font-medium text-white">Book a Demo</Link>
            <Link href="/product" className="rounded-full border border-black/10 bg-white px-4 py-2.5">Explore SpineWorkspace</Link>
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

      <footer className="bg-[#0E1320] text-sm text-neutral-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div>
            <p className="font-medium text-white">SpineWorkspace</p>
            <p className="mt-2">Where humans and AI work together on business work using shared contextual business memory.</p>
          </div>
          <div>
            <p className="text-white">Product</p>
            <ul className="mt-2 space-y-1">
              <li><Link href="/platform/fabric">Spine Fabric</Link></li>
              <li><Link href="/platform/workbench">Workbench</Link></li>
              <li><Link href="/platform/twin">Twin</Link></li>
              <li><Link href="/security">Governance</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white">Domains</p>
            <ul className="mt-2 space-y-1">
              <li><Link href="/solutions/account-success">Account Success</Link></li>
              <li><Link href="/solutions/sales">Sales and RevOps</Link></li>
              <li><Link href="/solutions/finance">Finance</Link></li>
              <li><Link href="/platform">Platform</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-white">Get started</p>
            <ul className="mt-2 space-y-1">
              <li><Link href="/demo">Book a Demo</Link></li>
              <li><Link href="/get-started">Activate Workspace</Link></li>
              <li><Link href="/how-it-works">See a workflow</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
