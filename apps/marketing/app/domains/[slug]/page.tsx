import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import pages from "@/lib/domains/domain-pages.json";

/**
 * Domain doors — rebuilt from the supplied UX Pilot designs (01 Executive … 12 Legal).
 *
 * The page follows the design's structure and copy exactly: domain rail, hero with the live Workbench mock,
 * the three pillars, "the work" sources panel, features, the dark governance loop, allocation, shared features,
 * the same-Spine links and the close. Colours are the design's own tokens, applied as literal values so the
 * marketing site's theme is untouched.
 *
 * Nine designs were supplied. Finance (07), Product (09) and Engineering (10) have no design, so they are not
 * generated here rather than invented.
 */

type DomainPage = (typeof pages)[keyof typeof pages];

const SLUGS = Object.keys(pages) as Array<keyof typeof pages>;
const byNumber = Object.values(pages).sort((a, b) => Number(a.num) - Number(b.num)) as DomainPage[];
const INK = "#0B1533";
const PAPER = "#F4F7FC";
const ACCENT = "#1A5CFF";
const LINE = "#E2E8F2";
const SLATE2 = "#5E6785";

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = (pages as Record<string, DomainPage>)[slug];
  return page ? { title: `${page.name} — SpineWorkspace`, description: page.h1 } : {};
}

function Rail({ current }: { current: DomainPage }) {
  return (
    <div style={{ borderColor: LINE }} className="sticky top-[61px] z-40 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center gap-4 px-5 lg:px-8">
        <span className="hidden shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] xl:block" style={{ color: "#9AA3BC" }}>
          Domains
        </span>
        <nav className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto py-2">
          {byNumber.map((domain) => {
            const active = domain.slug === current.slug;
            return (
              <Link
                key={domain.slug}
                href={`/domains/${domain.slug}`}
                className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium"
                style={active ? { background: ACCENT, color: "#fff" } : { color: SLATE2 }}
              >
                <span className="hidden font-mono text-[10px] opacity-50 2xl:inline">{domain.num}</span>
                {domain.name}
                {domain.slug === "account-success" ? <span className="h-1.5 w-1.5 rounded-full" style={{ background: ACCENT }} /> : null}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

function Shell({ page, children }: { page: DomainPage; children: React.ReactNode }) {
  return (
    <div style={{ background: PAPER, color: INK, fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui' }}>
      <header className="sticky top-0 z-50 border-b bg-white/85 backdrop-blur" style={{ borderColor: "rgba(0,0,0,.06)" }}>
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-3.5 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5 text-[17px] font-bold tracking-[-0.03em]">
            Spine<span style={{ color: ACCENT }}>Workspace</span>
          </Link>
          <nav className="hidden items-center gap-7 text-[13.5px] lg:flex" style={{ color: "rgba(11,21,51,.6)" }}>
            <Link href="/product">Product</Link>
            <Link href="/domains" className="flex items-center gap-1.5 font-medium" style={{ color: INK }}>
              Domains <span className="rounded px-1.5 py-0.5 font-mono text-[10px]" style={{ background: "rgba(0,0,0,.06)" }}>9</span>
            </Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/security">Governance</Link>
            <Link href="/demo">Demo</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/get-started" className="hidden px-3 py-2 text-[13.5px] font-medium sm:inline-flex" style={{ color: "rgba(11,21,51,.7)" }}>
              Activate Workspace
            </Link>
            <Link href="/demo" className="rounded-xl px-4 py-2 text-[13.5px] font-semibold text-white" style={{ background: ACCENT }}>
              Book a Demo
            </Link>
          </div>
        </div>
      </header>
      <Rail current={page} />
      <main>{children}</main>
      <footer className="text-white" style={{ background: INK }}>
        <div className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <div className="text-[17px] font-bold tracking-[-0.03em]">
                Spine<span style={{ color: "#8FB0FF" }}>Workspace</span>
              </div>
              <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/50">
                Where humans and AI work together on business work using shared contextual business memory.
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-[13px] font-semibold">Product</p>
              <ul className="mt-4 space-y-2.5 text-[13px] text-white/50">
                <li><Link href="/platform/fabric">Spine Fabric</Link></li>
                <li><Link href="/platform/workbench">Workbench</Link></li>
                <li><Link href="/platform/twin">Twin</Link></li>
                <li><Link href="/security">Governance</Link></li>
              </ul>
            </div>
            <div className="md:col-span-4">
              <p className="text-[13px] font-semibold">Domains</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px] text-white/50">
                {byNumber.map((domain) => (
                  <li key={domain.slug}><Link href={`/domains/${domain.slug}`}>{domain.name}</Link></li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-2">
              <p className="text-[13px] font-semibold">Get started</p>
              <ul className="mt-4 space-y-2.5 text-[13px] text-white/50">
                <li><Link href="/demo">Book a Demo</Link></li>
                <li><Link href="/get-started">Activate Workspace</Link></li>
                <li><Link href={`/domains/${page.slug}#workflow`}>See a workflow</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Spine InnovTech Private Limited. SpineWorkspace is a product of Spine InnovTech.</p>
            <p>spineworkspace.com</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default async function DomainPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = (pages as Record<string, DomainPage>)[slug];
  if (!page) notFound();

  const index = byNumber.findIndex((domain) => domain.slug === page.slug);
  const prev = byNumber[(index - 1 + byNumber.length) % byNumber.length];
  const next = byNumber[(index + 1) % byNumber.length];
  const mock = page.mock;

  return (
    <Shell page={page}>
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(180deg,#F8FAFE 0%,#F1F5FC 100%)" }}>
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-20 pt-10 lg:px-8 lg:pt-14">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: "#9AA3BC" }}>
            <Link href="/domains">Domains</Link>
            <span>›</span>
            <span style={{ color: "rgba(11,21,51,.7)" }}>{page.name}</span>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em]" style={{ border: `1px solid ${ACCENT}26`, background: "rgba(255,255,255,.7)", color: ACCENT }}>
                <i className={`${page.icon} text-[10px]`} aria-hidden="true" /> {page.num} / 12 · {page.name}
              </span>
              <h1 className="mt-6 text-[40px] font-bold leading-[1.04] tracking-[-0.04em] sm:text-[54px] lg:text-[62px]">{page.h1}</h1>
              <span className="mt-8 block h-0.5 w-14 rounded-full" style={{ background: ACCENT }} />
            </div>
            <div className="lg:col-span-5 lg:pb-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "#9AA3BC" }}>The work</p>
              <p className="mt-3 text-[17px] leading-relaxed" style={{ color: "rgba(11,21,51,.6)" }}>
                {page.work} <span className="font-medium" style={{ color: INK }}>{page.workBold}</span>
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/demo" className="rounded-xl px-5 py-3 text-[14px] font-semibold text-white" style={{ background: ACCENT }}>Book a Demo</Link>
                <a href="#workflow" className="rounded-xl border bg-white px-5 py-3 text-[14px] font-semibold" style={{ borderColor: LINE }}>See this workflow</a>
                <Link href="/get-started" className="px-2 py-3 text-[14px] font-medium" style={{ color: "rgba(11,21,51,.6)" }}>Activate Workspace</Link>
              </div>
            </div>
          </div>

          {/* Workbench mock */}
          <div id="workbench-mock" className="mt-14 overflow-hidden rounded-3xl border bg-white shadow-[0_40px_90px_-40px_rgba(26,60,140,0.35)]" style={{ borderColor: "#fff" }}>
            <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: LINE }}>
              <div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-black/10" /><span className="h-2.5 w-2.5 rounded-full bg-black/10" /><span className="h-2.5 w-2.5 rounded-full bg-black/10" /></div>
              <div className="hidden font-mono text-[11px] sm:block" style={{ color: "#9AA3BC" }}>Workbench · {page.name} · {mock.person}</div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-emerald-600"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Synced · fresh 2m</div>
            </div>
            <div className="grid lg:grid-cols-12">
              <aside className="hidden flex-col border-r p-3 lg:col-span-3 lg:flex" style={{ borderColor: LINE, background: "rgba(244,247,252,.6)" }}>
                <p className="px-2.5 pt-1 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "#9AA3BC" }}>Work in front of you</p>
                <ul className="mt-3 space-y-1">
                  {mock.rail.map((item, i) => (
                    <li key={item.title} className={`flex items-start gap-3 rounded-lg px-2.5 py-2.5 ${i === 0 ? "bg-white shadow-sm ring-1 ring-black/5" : ""}`}>
                      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md" style={{ background: i === 0 ? `${ACCENT}10` : "rgba(0,0,0,.04)", color: i === 0 ? ACCENT : "rgba(11,21,51,.45)" }} aria-hidden="true">•</span>
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] font-medium" style={{ color: i === 0 ? INK : "rgba(11,21,51,.75)" }}>{item.title}</span>
                        <span className="block truncate text-[11px]" style={{ color: "#9AA3BC" }}>{item.meta}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-center gap-3 border-t px-2.5 pt-4" style={{ borderColor: LINE }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mock.avatar} alt={mock.person} className="h-8 w-8 rounded-full object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium">{mock.person}</p>
                    <p className="truncate text-[11px]" style={{ color: "#9AA3BC" }}>{mock.role}</p>
                  </div>
                </div>
              </aside>
              <div className="p-5 sm:p-7 lg:col-span-5">
                <span className="rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-wider" style={{ background: "#FFFBEB", color: "#B45309", border: "1px solid #FDE68A" }}>{mock.fields.State ?? "In review"}</span>
                <h3 className="mt-3 text-[21px] font-semibold tracking-tight">{mock.itemTitle}</h3>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {mock.metrics.map((metric) => (
                    <div key={metric.label} className="rounded-xl border p-3" style={{ borderColor: LINE }}>
                      <p className="truncate font-mono text-[9.5px] uppercase tracking-wider" style={{ color: "#9AA3BC" }}>{metric.label}</p>
                      <p className="mt-1.5 text-[17px] font-semibold tracking-tight sm:text-[19px]">{metric.value}</p>
                      <p className="mt-0.5 truncate text-[11px]" style={{ color: SLATE2 }}>{metric.note}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "#9AA3BC" }}>What changed · assembled context</p>
                <ul className="mt-1 divide-y" style={{ borderColor: LINE }}>
                  {mock.context.map((row) => (
                    <li key={row.title} className="flex items-start gap-3 py-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md" style={{ background: PAPER, color: SLATE2 }} aria-hidden="true">•</span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium leading-snug">{row.title}</span>
                        <span className="mt-0.5 block font-mono text-[10.5px]" style={{ color: "#9AA3BC" }}>{row.src}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t p-5 sm:p-6 lg:col-span-4 lg:border-l lg:border-t-0" style={{ borderColor: LINE, background: "#F7F9FD" }}>
                <div className="flex items-center justify-between">
                  <span className="text-[13.5px] font-semibold">Your Twin</span>
                  <span className="font-mono text-[10px]" style={{ color: "#9AA3BC" }}>Scoped to {mock.person.split(" ")[0]}</span>
                </div>
                <div className="mt-4 rounded-xl border bg-white p-4 shadow-sm" style={{ borderColor: "#FCD34D" }}>
                  <span className="rounded-md px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider" style={{ background: "#FFFBEB", color: "#B45309" }}>Proposal · awaiting you</span>
                  <p className="mt-3 text-[13.5px] font-medium leading-snug">{mock.proposal}</p>
                  <dl className="mt-4 space-y-1.5 font-mono text-[10.5px]">
                    {Object.entries(mock.fields).map(([key, value]) => (
                      <div key={key} className="flex justify-between gap-3">
                        <dt style={{ color: "#9AA3BC" }}>{key}</dt>
                        <dd className="truncate text-right" style={{ color: "rgba(11,21,51,.75)" }}>{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 flex gap-2">
                    <button className="flex-1 rounded-lg px-3 py-2 text-[12.5px] font-medium text-white" style={{ background: INK }}>Approve</button>
                    <button className="rounded-lg border px-3 py-2 text-[12.5px] font-medium" style={{ borderColor: "rgba(0,0,0,.1)" }}>Edit</button>
                    <button className="rounded-lg border px-3 py-2 text-[12.5px] font-medium" style={{ borderColor: "rgba(0,0,0,.1)", color: SLATE2 }}>Decline</button>
                  </div>
                </div>
                <ul className="mt-5 space-y-2.5 text-[12px]" style={{ color: "rgba(11,21,51,.65)" }}>
                  <li className="flex items-center gap-2.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Context assembled from {mock.evidence}</li>
                  <li className="flex items-center gap-2.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Ready for your review</li>
                  <li className="flex items-center gap-2.5" style={{ color: "#9AA3BC" }}><span className="h-2 w-2 rounded-full border" style={{ borderColor: "rgba(11,21,51,.3)" }} />Receipt &amp; reconciliation after approval</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="border-t bg-white/70" style={{ borderColor: LINE }}>
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-10 md:grid-cols-3 lg:px-8">
          {[
            ["fa-solid fa-database", "Your systems stay authoritative.", "CRM, support, finance, contracts and more."],
            ["fa-solid fa-user-group", "Humans stay in control.", "Review, decide and approve."],
            ["fa-solid fa-bolt", "Context stays with the work.", "From insight to action, across every handoff."],
          ].map(([icon, title, body]) => (
            <div key={title} className="flex items-start gap-4">
              <i className={`${icon} mt-1 text-[22px]`} style={{ color: ACCENT }} aria-hidden="true" />
              <div>
                <p className="text-[16px] font-bold tracking-tight">{title}</p>
                <p className="mt-1 text-[14px]" style={{ color: SLATE2 }}>{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* The work */}
      <section className="border-y bg-white" style={{ borderColor: LINE }}>
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 py-20 lg:grid-cols-12 lg:px-8 lg:py-28">
          <div className="lg:col-span-5">
            <p className="text-[13px] font-semibold" style={{ color: ACCENT }}>The work today</p>
            <h2 className="mt-4 text-[30px] font-bold leading-[1.1] tracking-[-0.035em] sm:text-[38px]">{page.workSection.h2}</h2>
            <p className="mt-5 text-[17px] leading-relaxed" style={{ color: SLATE2 }}>{page.workSection.body}</p>
            <div className="mt-8 flex items-start gap-3 rounded-xl p-4 text-[13.5px] leading-relaxed" style={{ background: PAPER, color: "rgba(11,21,51,.65)" }}>
              <i className="fa-solid fa-circle-info mt-0.5" style={{ color: ACCENT }} aria-hidden="true" />
              <span>SpineWorkspace does not replace these systems. They stay the place of record. Spine is the contextual business memory between them.</span>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-2xl border p-5 sm:p-6" style={{ borderColor: LINE, background: PAPER }}>
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "rgba(11,21,51,.45)" }}>Where the pieces live</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "rgba(11,21,51,.35)" }}>{page.workSection.sources.length} systems of record</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {page.workSection.sources.map((source) => (
                  <div key={source.title} className="rounded-lg border bg-white p-3" style={{ borderColor: LINE }}>
                    <i className={`${source.icon} text-[13px]`} style={{ color: "rgba(11,21,51,.45)" }} aria-hidden="true" />
                    <p className="mt-2.5 text-[13px] font-semibold">{source.title}</p>
                    <p className="mt-0.5 font-mono text-[10.5px]" style={{ color: "#9AA3BC" }}>{source.sub}</p>
                  </div>
                ))}
              </div>
              <div className="my-5 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "rgba(11,21,51,.4)" }}>
                <span className="h-px flex-1 bg-black/10" />
                <span>Spine Fabric resolves, orders, keeps evidence</span>
                <span className="h-px flex-1 bg-black/10" />
              </div>
              <div className="flex flex-col gap-4 rounded-xl p-5 text-white sm:flex-row sm:items-center sm:justify-between" style={{ background: INK }}>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "#8FB0FF" }}>{page.workSection.projectionLabel}</p>
                  <p className="mt-1.5 text-[18px] font-semibold tracking-tight">{page.workSection.projectionTitle}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {page.workSection.chips.map((chip) => (
                    <span key={chip} className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10.5px] text-white/60">{chip}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ background: PAPER }}>
        <div className="mx-auto w-full max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <p className="text-[13px] font-semibold" style={{ color: ACCENT }}>Features</p>
          <h2 className="mt-4 text-[30px] font-bold tracking-[-0.035em] sm:text-[40px]">{page.name} features.</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-[#E2E8F2] sm:grid-cols-2 lg:grid-cols-3" style={{ borderColor: LINE }}>
            {page.features.map((feature, i) => (
              <div key={feature.title} className="bg-white p-7">
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: `${ACCENT}12`, color: ACCENT }}>
                    <i className={`${feature.icon} text-[15px]`} aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px]" style={{ color: "#9AA3BC" }}>{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-6 text-[16px] font-semibold leading-snug tracking-tight">{feature.title}</p>
                <span className="mt-5 inline-flex rounded-md px-2 py-1 font-mono text-[10px] uppercase tracking-wider" style={{ background: PAPER, color: "rgba(11,21,51,.5)" }}>{feature.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Governance loop */}
      <section id="workflow" className="relative overflow-hidden text-white" style={{ background: INK }}>
        <div className="relative mx-auto w-full max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <p className="text-[13px] font-semibold" style={{ color: "#8FB0FF" }}>See this workflow</p>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.1] tracking-[-0.035em] sm:text-[40px]">
            AI can propose.<br /><span className="text-white/40">Governance decides.</span>
          </h2>
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-white/70">
            {page.workflow.item}
          </p>
          <ol className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {page.workflow.steps.map((step, i) => (
              <li key={step.label} className={`rounded-xl border p-5 ${i === 3 ? "border-[#1A5CFF] bg-[#1A5CFF]/15" : "border-white/10 bg-white/[0.03]"}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/45">{step.label}</span>
                  <i className={`${step.icon} text-[12px] text-white/40`} aria-hidden="true" />
                </div>
                <p className="mt-7 text-[15px] font-semibold leading-snug">{step.title}</p>
                <p className="mt-2 font-mono text-[10.5px] leading-relaxed text-white/45">{step.meta}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-[13px] text-white/60">
            Nothing important writes back silently. The outcome returns, is reconciled, and becomes the context for the next piece of work.
          </div>
        </div>
      </section>

      {/* Allocation */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <p className="text-[13px] font-semibold" style={{ color: ACCENT }}>Allocation · {page.name}</p>
          <h2 className="mt-4 text-[30px] font-bold leading-[1.1] tracking-[-0.035em] sm:text-[40px]">Let humans and AI share the work — not the authority.</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {[
              ["You keep", page.allocation.keep, PAPER, INK],
              ["Your Twin takes", page.allocation.twin, "#fff", INK],
            ].map(([title, items, bg, ink]) => (
              <div key={String(title)} className="rounded-2xl border p-6 sm:p-7" style={{ borderColor: LINE, background: String(bg), color: String(ink) }}>
                <p className="text-[15px] font-semibold">{String(title)}</p>
                <ul className="mt-3 divide-y" style={{ borderColor: "rgba(0,0,0,.07)" }}>
                  {(items as string[]).map((entry) => (
                    <li key={entry} className="flex items-center justify-between py-3.5 text-[14px]" style={{ color: "rgba(11,21,51,.75)" }}>{entry}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl px-5 py-3.5 text-[13.5px] text-white" style={{ background: INK }}>
            Consequential actions wait for the person who has authority.
          </div>
        </div>
      </section>

      {/* Related */}
      <section style={{ background: PAPER }}>
        <div className="mx-auto w-full max-w-7xl px-5 pb-20 lg:px-8 lg:pb-28">
          <div className="rounded-3xl border bg-white p-6 sm:p-10" style={{ borderColor: LINE }}>
            <p className="text-[13px] font-semibold" style={{ color: ACCENT }}>Same Spine</p>
            <h3 className="mt-4 text-[24px] font-semibold leading-tight tracking-[-0.02em]">{page.name} works from the same context as</h3>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {page.related.map((entry) => (
                <Link key={entry.title} href={`/domains/${entry.title.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="rounded-xl border p-5" style={{ borderColor: LINE }}>
                  <i className={`${entry.icon} text-[13px]`} style={{ color: ACCENT }} aria-hidden="true" />
                  <p className="mt-5 text-[15px] font-semibold">{entry.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed" style={{ color: SLATE2 }}>{entry.desc}</p>
                </Link>
              ))}
            </div>
            <div className="mt-10 flex items-center justify-between gap-4 border-t pt-6" style={{ borderColor: LINE }}>
              <Link href={`/domains/${prev.slug}`} className="text-[14px] font-medium">← Previous · {prev.num} {prev.name}</Link>
              <Link href={`/domains/${next.slug}`} className="text-[14px] font-medium">Next · {next.num} {next.name} →</Link>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  );
}
