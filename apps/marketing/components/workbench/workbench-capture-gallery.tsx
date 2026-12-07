"use client";

import { useId, useRef, useState } from "react";
import { Expand, MoveHorizontal, X } from "lucide-react";
import type { DemoCapture } from "@/lib/demo-capture-manifest";

/** Product photography from the reviewed app capture inventory. */
export function WorkbenchCaptureGallery({ captures }: { captures: readonly DemoCapture[] }) {
  const [selected, setSelected] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, true>>({});
  const uid = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const capture = captures[selected] ?? captures[0];
  if (!capture) return null;
  const mobile = capture.mobile?.status === "ready" ? capture.mobile : undefined;
  const previewKey = `${capture.id}:preview`;
  const fullViewKey = `${capture.id}:full`;
  function markUnavailable(key: string) {
    setFailedImages((previous) => ({ ...previous, [key]: true }));
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-xl bg-white text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4ebf3] px-4 py-3 sm:px-5">
        <div
          role="tablist"
          aria-label="Workbench views"
          className="flex max-w-full gap-1 overflow-x-auto"
        >
          {captures.map((item, index) => (
            <button
              key={item.id}
              id={`${uid}-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={selected === index}
              aria-controls={`${uid}-panel`}
              tabIndex={selected === index ? 0 : -1}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                event.preventDefault();
                const next =
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? captures.length - 1
                      : (index + (event.key === "ArrowRight" ? 1 : captures.length - 1)) %
                        captures.length;
                setSelected(next);
                document.getElementById(`${uid}-tab-${next}`)?.focus();
              }}
              className={`min-h-11 shrink-0 rounded-lg px-3 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${selected === index ? "bg-[#eaf3ff] text-[#0055b8]" : "text-[#526479] hover:bg-slate-50"}`}
            >
              {item.title}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-medium text-[#0055b8] hover:bg-blue-50"
          aria-label={`Enlarge ${capture.title}`}
        >
          <Expand size={15} aria-hidden /> Full view
        </button>
      </div>
      <div className="border-b border-[#e4ebf3] bg-[#f8fbff] px-4 py-3 sm:px-5" aria-live="polite">
        <p className="text-xs font-semibold text-[#0055b8]">{capture.label}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#526479]">{capture.caption}</p>
      </div>
      {!mobile ? (
        <p className="flex items-center justify-center gap-2 bg-[#f5f8fc] px-4 py-2 text-xs text-[#526479] md:hidden">
          <MoveHorizontal size={14} aria-hidden /> Scroll sideways to explore the view
        </p>
      ) : null}
      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${selected}`}
        tabIndex={0}
        className="overflow-x-auto bg-[#f5f8fc] focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        {failedImages[previewKey] ? (
          <p className="p-5 text-sm text-foreground" role="status">The {capture.title} capture is unavailable. Its description is shown above.</p>
        ) : <picture key={previewKey}>
          {mobile ? (
            <source
              media="(max-width: 639px)"
              srcSet={mobile.src}
              width={mobile.width}
              height={mobile.height}
            />
          ) : null}
          {/* Native picture preserves exact screenshot dimensions and genuine mobile sources. */}
          <img
            src={capture.desktop.src}
            width={capture.desktop.width}
            height={capture.desktop.height}
            alt={capture.alt}
            className={`block h-auto w-full ${mobile ? "" : "min-w-[800px]"}`}
            loading="eager"
            ref={(image) => {
              // The server-rendered capture can fail before React hydrates.
              if (image?.complete && image.naturalWidth === 0) markUnavailable(previewKey);
            }}
            onError={() => markUnavailable(previewKey)}
          />
        </picture>}
      </div>
      <dialog
        ref={dialog}
        aria-label={`${capture.title} full view`}
        className="m-auto max-h-[95dvh] w-[96vw] max-w-[1600px] rounded-xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/60"
      >
        <div className="sticky top-0 flex items-center justify-between gap-4 border-b bg-white px-5 py-2">
          <div>
            <p className="text-sm font-semibold text-[#122d4c]">{capture.title}</p>
            <p className="mt-1 text-xs text-[#526479]">{capture.label}</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={() => dialog.current?.close()}
            aria-label="Close full view"
            className="flex size-11 items-center justify-center rounded-lg hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="overflow-x-auto">
          {failedImages[fullViewKey] ? (
            <p className="p-5 text-sm text-foreground" role="status">The full-size {capture.title} capture is unavailable.</p>
          ) : <img
            key={fullViewKey}
            src={capture.desktop.src}
            width={capture.desktop.width}
            height={capture.desktop.height}
            alt={capture.alt}
            className="h-auto w-full min-w-[1000px]"
            loading="lazy"
            onError={() => markUnavailable(fullViewKey)}
          />}
        </div>
      </dialog>
    </div>
  );
}
