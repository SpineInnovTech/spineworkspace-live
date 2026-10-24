"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Maximize2, X } from "lucide-react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./ui/dialog";
import "./workbench-capture-gallery.css";

export interface CapturedWorkbenchView {
  id: string; title: string; desktop: string; mobile: string; alt: string;
  width: number; height: number; sourceCommit: string; capturedAt: string;
  route: string; sourceBuildId: string; fixtureSha256: string; dataMode: "fictional";
  description?: string;
}
/** Actual frontend captures. Interaction switches images or enlarges them; it never simulates application actions. */
export function WorkbenchCaptureGallery({ captures, priority = false, modalClassName = "" }: { captures: readonly CapturedWorkbenchView[]; priority?: boolean; modalClassName?: string }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const shot = captures[active];
  if (!shot) return null;
  function changeTab(event: KeyboardEvent<HTMLButtonElement>) {
    const next = event.key === "ArrowRight" ? (active + 1) % captures.length : event.key === "ArrowLeft" ? (active + captures.length - 1) % captures.length : event.key === "Home" ? 0 : event.key === "End" ? captures.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); setActive(next); document.getElementById(`${id}-tab-${next}`)?.focus();
  }
  return <Dialog><div className="sw-capture-gallery" aria-label="Actual Workbench product views">
    <div className="sw-capture-toolbar"><p>Actual product UI · Example data</p><DialogTrigger asChild><button type="button" aria-label={`Enlarge ${shot.title} screenshot`}><Maximize2 size={15} aria-hidden="true" />Enlarge view</button></DialogTrigger></div>
    {captures.length > 1 ? <div className="sw-capture-tabs" role="tablist" aria-label="Workbench screenshots">{captures.map((capture, index) => <button type="button" key={capture.id} id={`${id}-tab-${index}`} role="tab" aria-controls={`${id}-panel`} aria-selected={active === index} tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={changeTab}>{capture.title}</button>)}</div> : null}
    <figure id={`${id}-panel`} role={captures.length > 1 ? "tabpanel" : undefined} aria-labelledby={captures.length > 1 ? `${id}-tab-${active}` : undefined} tabIndex={captures.length > 1 ? 0 : undefined}>
      <picture><source media="(max-width: 700px)" srcSet={shot.mobile} width={390} height={844} /><img src={shot.desktop} width={shot.width} height={shot.height} alt={shot.alt} loading={priority && active === 0 ? "eager" : "lazy"} fetchPriority={priority && active === 0 ? "high" : "auto"} /></picture>
      <figcaption aria-live="polite"><div><strong>{shot.title}</strong>{shot.description ? <p>{shot.description}</p> : null}</div><span>Captured from SpineWorkspace. Records and values are fictional.</span></figcaption>
    </figure>
    <DialogContent className={`sw-capture-modal ${modalClassName}`} overlayClassName="sw-capture-backdrop" showCloseButton={false}>
      <header><div><DialogTitle>{shot.title}</DialogTitle><DialogDescription>Actual product UI · Example data</DialogDescription></div><DialogClose asChild><button type="button" aria-label="Close enlarged screenshot"><X size={20} aria-hidden="true" /></button></DialogClose></header>
      <div className="sw-capture-full-image"><img src={shot.desktop} width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" /></div>
    </DialogContent>
  </div></Dialog>;
}
