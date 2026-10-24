"use client";

import { Plus_Jakarta_Sans } from "next/font/google";
import { useId, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, Minus, Plus } from "lucide-react";
import { MagicCard } from "@spineworkspace/design-system/components/magicui/magic-card";
import { estimateWorkspacePrice, publicSolutionAuthPath, WORKSPACE_PRICING, type PublicSolution } from "@spineworkspace/workbench-config";
import { WorkbenchCaptureGallery } from "@spineworkspace/design-system/components/workbench-capture-gallery";
import { SpineLogo } from "@/components/brand/spine-logo";
import "./solution-landing.css";

const publicFont = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], display: "swap", variable: "--font-marketing" });

export interface PublicWorkbenchCapture {
  desktop: string; mobile: string; title: string; alt: string;
  sourceCommit: string; capturedAt: string; width: number; height: number;
}
function quantity(value: string, minimum: number): number | null {
  const number = Number(value);
  return value.trim() && Number.isSafeInteger(number) && number >= minimum && number <= 10000 ? number : null;
}
export function SolutionLanding({ solution, solutions, capture, productOrigin, returnPath }: {
  solution: PublicSolution; solutions: PublicSolution[]; capture: PublicWorkbenchCapture | null; productOrigin: string; returnPath?: string;
}) {
  const [seats, setSeats] = useState("5"), [tools, setTools] = useState("3"), [streams, setStreams] = useState("2");
  const [capacity, setCapacity] = useState(false), [annual, setAnnual] = useState(false);
  const navigation = useRef<HTMLDetailsElement>(null);
  const id = useId();
  const seatCount = quantity(seats, 1), toolCount = quantity(tools, 0), streamCount = quantity(streams, 0);
  const estimate = seatCount !== null && toolCount !== null && streamCount !== null
    ? estimateWorkspacePrice({ seats: seatCount, tools: toolCount, syncStreams: streamCount, highCapacity: capacity, interval: annual ? "annual" : "monthly" }) : null;
  const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
  const login = publicSolutionAuthPath(solution, "login", returnPath), signup = publicSolutionAuthPath(solution, "signup", returnPath);
  return <div className={`sw-domain ${publicFont.className}`}>
    <a className="sw-skip" href="#domain-content">Skip to content</a>
    <header className="sw-header"><div className="sw-header-inner">
      <a className="sw-brand" href={productOrigin}><SpineLogo variant="on-light" className="sw-logo" /><span>SpineWorkspace</span></a>
      <nav aria-label="Domain navigation">
        <a href="#features">Features</a><a href="#workbench">Workbench</a><a href="#pricing">Pricing</a>
        <details ref={navigation} className="sw-solution-menu" onKeyDown={event => { if (event.key === "Escape") { event.currentTarget.open = false; event.currentTarget.querySelector("summary")?.focus(); } }}>
          <summary>Solutions<ChevronDown size={14} aria-hidden="true" /></summary>
          <div className="sw-solution-links">{solutions.map(item => <a key={item.domainId} href={item.origin} aria-current={item.domainId === solution.domainId ? "page" : undefined}>{item.label}<ArrowRight size={14} aria-hidden="true" /></a>)}</div>
        </details>
      </nav>
      <a className="sw-button sw-primary sw-header-login" href={login}>Log in<ArrowRight size={15} aria-hidden="true" /></a>
    </div></header>
    <main id="domain-content">
      <section className="sw-hero"><p className="sw-eyebrow">SpineWorkspace for {solution.label}</p><h1>{solution.headline}</h1><p className="sw-lead">{solution.description}</p><div className="sw-actions"><a className="sw-button sw-primary" href={signup}>Get started with {solution.label}<ArrowRight size={16} aria-hidden="true" /></a><a className="sw-button sw-secondary" href="#workbench">See the Workbench</a></div><p className="sw-entry-note">One workspace. Your domain is already selected.</p></section>
      <section id="workbench" className="sw-section sw-workbench" aria-labelledby={`${id}-workbench`}>
        <div className="sw-section-heading"><div><p className="sw-eyebrow">Your working place</p><h2 id={`${id}-workbench`}>The {solution.label} Workbench.</h2></div></div>
        {capture ? <WorkbenchCaptureGallery captures={[{ ...capture, id: solution.domainId }]} priority modalClassName={`${publicFont.className} ${publicFont.variable}`} /> : <div className="sw-preview-unavailable" role="status">A reviewed product capture for this domain is not available yet.</div>}
      </section>
      <section id="features" className="sw-section" aria-labelledby={`${id}-features`}><div className="sw-section-heading"><div><p className="sw-eyebrow">Built around your responsibility</p><h2 id={`${id}-features`}>Keep the whole decision in view.</h2></div></div><div className="sw-feature-grid">{solution.features.map(feature => <MagicCard key={feature.title} className="sw-feature" innerClassName="sw-feature-inner" gradientFrom="var(--iw-brand-blue)" gradientTo="var(--iw-brand-ice)"><span className="sw-feature-icon"><Check size={21} aria-hidden="true" /></span><h3>{feature.title}</h3><p>{feature.description}</p></MagicCard>)}</div><p className="sw-scope-note">Views and connected capabilities follow your verified membership, source permissions and supported integrations.</p></section>
      <section id="pricing" className="sw-section" aria-labelledby={`${id}-pricing`}><div className="sw-section-heading"><div><p className="sw-eyebrow">Pricing for {solution.label}</p><h2 id={`${id}-pricing`}>Start with the workspace you need.</h2><p>One workspace calculation, across your authorized domains.</p></div></div><div className="sw-pricing-grid"><div className="sw-price-controls">
        {([{ label: "People", value: seats, set: setSeats, min: 1, rate: `${money(WORKSPACE_PRICING.seatMonthlyCents)} per seat / month` }, { label: "Connected tools", value: tools, set: setTools, min: 0, rate: `${money(WORKSPACE_PRICING.toolMonthlyCents)} per tool / month` }, { label: "High-frequency sync streams", value: streams, set: setStreams, min: 0, rate: `${money(WORKSPACE_PRICING.syncStreamMonthlyCents)} per stream / month` }]).map(control => {
          const current = quantity(control.value, control.min), inputId = `${id}-${control.label.replaceAll(" ", "-")}`;
          const adjust = (direction: number) => control.set(String(current === null ? control.min : Math.min(10000, Math.max(control.min, current + direction))));
          return <div className="sw-price-control" key={control.label}>
            <label htmlFor={inputId}><strong>{control.label}</strong><small>{control.rate}</small></label>
            <div className="sw-quantity">
              <button type="button" aria-label={`Decrease ${control.label}`} disabled={current === control.min} onClick={() => adjust(-1)}><Minus size={14} aria-hidden="true" /></button>
              <input id={inputId} type="number" inputMode="numeric" required min={control.min} max={10000} step={1} value={control.value} aria-invalid={current === null} onChange={event => control.set(event.target.value)} />
              <button type="button" aria-label={`Increase ${control.label}`} disabled={current === 10000} onClick={() => adjust(1)}><Plus size={14} aria-hidden="true" /></button>
            </div>
          </div>;
        })}
        <label className="sw-checkbox"><input type="checkbox" checked={capacity} onChange={event => setCapacity(event.target.checked)} /><span>Additional capacity<small>{money(WORKSPACE_PRICING.capacityMonthlyCents)} / month</small></span></label><label className="sw-checkbox"><input type="checkbox" checked={annual} onChange={event => setAnnual(event.target.checked)} /><span>Annual billing<small>20% discount</small></span></label>
      </div><aside className="sw-price-total" aria-label="Workspace price estimate"><p>Estimated workspace price</p><p className="sw-price-number" aria-live="polite">{estimate ? money(estimate.monthlyEquivalentCents) : "—"}<span> / month{annual ? " equivalent" : ""}</span></p><p>{estimate ? annual ? `${money(estimate.billedCents)} billed annually` : "Monthly billing" : "Enter valid whole-number quantities"} · USD</p><dl><div><dt>People</dt><dd>{seatCount === null ? "—" : money(seatCount * WORKSPACE_PRICING.seatMonthlyCents)}</dd></div><div><dt>Connected tools</dt><dd>{toolCount === null ? "—" : money(toolCount * WORKSPACE_PRICING.toolMonthlyCents)}</dd></div><div><dt>Sync streams</dt><dd>{streamCount === null ? "—" : money(streamCount * WORKSPACE_PRICING.syncStreamMonthlyCents)}</dd></div>{capacity ? <div><dt>Additional capacity</dt><dd>{money(WORKSPACE_PRICING.capacityMonthlyCents)}</dd></div> : null}</dl><a className="sw-button sw-primary" href={`${productOrigin}/contact?topic=pricing&domain=${solution.slug}`}>Discuss this configuration<ArrowRight size={15} aria-hidden="true" /></a><p className="sw-price-note">Supported connections, capacity and commercial scope are confirmed with your team.</p></aside></div></section>
      <section className="sw-final"><div><h2>Make the next {solution.label} decision with context.</h2><p>Enter through your domain. Continue in one governed workspace.</p></div><a className="sw-button sw-primary" href={login}>Log in to {solution.label}<ArrowRight size={16} aria-hidden="true" /></a></section>
    </main>
    <footer className="sw-footer"><a className="sw-brand" href={productOrigin}><SpineLogo variant="on-light" className="sw-logo" />SpineWorkspace</a><p>Humans govern the business. AI helps the work.</p><div>{solutions.map(item => <a key={item.domainId} href={item.origin}>{item.label}</a>)}</div><small>© 2026 Spine InnovTech. All rights reserved.</small></footer>

  </div>;
}
