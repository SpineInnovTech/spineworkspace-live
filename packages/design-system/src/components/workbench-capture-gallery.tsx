"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Maximize2, X } from "lucide-react";
import "./workbench-capture-gallery.css";

export interface CapturedWorkbenchView {
  id: string; title: string; desktop: string; mobile: string; alt: string;
  width: number; height: number; sourceCommit: string; capturedAt: string;
}
/** Actual frontend captures. Interaction switches images or enlarges them; it never simulates application actions. */
export function WorkbenchCaptureGallery({ captures, priority = false }: { captures: readonly CapturedWorkbenchView[]; priority?: boolean }) {
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null), id = useId();
  const shot = captures[active];
  if (!shot) return null;
  function changeTab(event: KeyboardEvent<HTMLButtonElement>) {
    const next = event.key === "ArrowRight" ? (active + 1) % captures.length : event.key === "ArrowLeft" ? (active + captures.length - 1) % captures.length : event.key === "Home" ? 0 : event.key === "End" ? captures.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); setActive(next); document.getElementById(`${id}-tab-${next}`)?.focus();
  }
  return <div className="sw-capture-gallery" aria-label="Actual Workbench product views">
    <div className="sw-capture-toolbar"><p>Actual product UI · Example data</p><button type="button" onClick={() => dialog.current?.showModal()} aria-label={`Enlarge ${shot.title} screenshot`}><Maximize2 size={15} aria-hidden="true" />Enlarge view</button></div>
    {captures.length > 1 ? <div className="sw-capture-tabs" role="tablist" aria-label="Workbench screenshots">{captures.map((capture, index) => <button type="button" key={capture.id} id={`${id}-tab-${index}`} role="tab" aria-controls={`${id}-panel`} aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={changeTab}>{capture.title}</button>)}</div> : null}
    <figure id={`${id}-panel`} role={captures.length > 1 ? "tabpanel" : undefined} aria-labelledby={captures.length > 1 ? `${id}-tab-${active}` : undefined} tabIndex={captures.length > 1 ? 0 : undefined}>
      <picture><source media="(max-width: 700px)" srcSet={shot.mobile} width={390} height={844} /><img src={shot.desktop} width={shot.width} height={shot.height} alt={shot.alt} loading={priority && active === 0 ? "eager" : "lazy"} fetchPriority={priority && active === 0 ? "high" : "auto"} /></picture>
      <figcaption aria-live="polite"><strong>{shot.title}</strong><span>Captured from SpineWorkspace. Records and values are fictional.</span></figcaption>
    </figure>
    <dialog ref={dialog} aria-labelledby={`${id}-zoom-title`} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <header><div><h2 id={`${id}-zoom-title`}>{shot.title}</h2><p>Actual product UI · Example data</p></div><button type="button" autoFocus aria-label="Close enlarged screenshot" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true" /></button></header>
      <div className="sw-capture-full-image"><img src={shot.desktop} width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" /></div>
    </dialog>
  </div>;
}
