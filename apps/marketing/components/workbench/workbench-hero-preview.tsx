"use client";

import { useId, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowRight, Database, FileText, MessageSquare, Sparkles, Check, Layers, ShieldCheck } from "lucide-react";
import { MagicCard } from "@spineworkspace/design-system/components/magicui/magic-card";
import { BrandMark } from "@/components/brand-mark";

const SCENES = [
  { id: "context", label: "Shared context", title: "The story, in one place", description: "Connect the records, conversations and commitments behind a decision." },
  { id: "prepare", label: "AI preparation", title: "A useful next step", description: "Your Twin prepares a proposal grounded in the context and its evidence." },
  { id: "review", label: "Human review", title: "The decision stays with you", description: "Review the proposal, understand its limits and carry your decision forward." },
] as const;

/** A conceptual walkthrough. No account, metric, or outcome is presented as live. */
export function WorkbenchHeroPreview() {
  const [active, setActive] = useState(0);
  const id = useId();
  const scene = SCENES[active];
  function changeTab(event: KeyboardEvent<HTMLButtonElement>) {
    const next = event.key === "ArrowRight" ? (active + 1) % 3 : event.key === "ArrowLeft" ? (active + 2) % 3 : event.key === "Home" ? 0 : event.key === "End" ? 2 : null;
    if (next === null) return;
    event.preventDefault(); setActive(next); document.getElementById(`${id}-tab-${next}`)?.focus();
  }
  return <div className="ws-product-preview" aria-label="Illustrative SpineWorkspace walkthrough">
    <div className="ws-preview-titlebar"><span><BrandMark />SpineWorkspace</span><span className="ws-preview-example">Product example</span></div>
    <div className="ws-preview-tabs" role="tablist" aria-label="Workspace walkthrough">
      {SCENES.map((item, index) => <button key={item.id} id={`${id}-tab-${index}`} role="tab" aria-selected={active === index} aria-controls={`${id}-panel`} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={changeTab}>{item.label}</button>)}
    </div>
    <div className="ws-preview-scene" role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} tabIndex={0}>
      {active === 0 ? <>
        <div className="ws-preview-sources" aria-label="Source context">
          {[[Database, "Records"], [MessageSquare, "Conversations"], [FileText, "Agreements"]].map(([Icon, label]) => {
            const Symbol = Icon as typeof Database;
            return <div key={label as string}><Symbol aria-hidden="true" size={18} /><span>{label as string}</span></div>;
          })}
        </div>
        <div className="ws-preview-thread" aria-hidden="true"><span /><span /><span /></div>
        <MagicCard as="div" className="ws-preview-context" innerClassName="ws-preview-context-inner">
          <div className="ws-preview-context-heading"><span className="ws-preview-icon"><Layers size={21} aria-hidden="true" /></span><div><span className="ws-preview-kicker">Shared business context</span><h3>What matters. And why.</h3></div></div>
          <p>Records, commitments and open questions, connected to the work.</p>
          <div className="ws-preview-evidence"><span>Evidence</span><span>Decisions</span><span>Next steps</span></div>
        </MagicCard>
      </> : active === 1 ? <MagicCard as="div" className="ws-preview-context ws-preview-draft" innerClassName="ws-preview-context-inner">
        <div className="ws-preview-context-heading"><span className="ws-preview-icon"><Sparkles size={21} aria-hidden="true" /></span><div><span className="ws-preview-kicker">Twin preparation</span><h3>Prepare, with context.</h3></div></div>
        <p>“What changed, what is missing, and what should we consider next?”</p>
        <ul>{["Review the available evidence", "Make uncertainty visible", "Prepare a proposal for review"].map(text => <li key={text}><Check size={15} aria-hidden="true" />{text}</li>)}</ul>
        <span className="ws-preview-draft-label">Illustrative draft · awaiting human review</span>
      </MagicCard> : <MagicCard as="div" className="ws-preview-context ws-preview-draft" innerClassName="ws-preview-context-inner">
        <div className="ws-preview-context-heading"><span className="ws-preview-icon"><ShieldCheck size={21} aria-hidden="true" /></span><div><span className="ws-preview-kicker">Human authority</span><h3>Review. Decide. Continue.</h3></div></div>
        <p>Keep the rationale, the evidence and the proposed action in view before making a decision.</p>
        <div className="ws-preview-review-flow"><span>Proposal</span><ArrowRight size={16} aria-hidden="true" /><span>Review</span><ArrowRight size={16} aria-hidden="true" /><span>Decision</span></div>
        <span className="ws-preview-draft-label">Authority stays with people.</span>
      </MagicCard>}
    </div>
    <div className="ws-preview-caption" aria-live="polite"><h3>{scene.title}</h3><p>{scene.description}</p><Link href="/platform/workbench">Explore the Workbench<ArrowRight size={14} aria-hidden="true" /></Link></div>
  </div>;
}
