import { useEffect, useRef } from 'react';
import type { LoadedSlide } from '@/slideLoader';

export interface SpeakerNoteItem {
  kind: 'bullet' | 'paragraph';
  text: string;
}

export function parseSpeakerNotes(raw?: string): SpeakerNoteItem[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line) => {
      const bulletMatch = line.match(/^(?:[-•*])\s+(.*)$/);
      if (bulletMatch) {
        return { kind: 'bullet' as const, text: bulletMatch[1].trim() };
      }
      return { kind: 'paragraph' as const, text: line };
    });
}

export interface SpeakerNotesDrawerProps {
  slide: LoadedSlide;
  slideIndex: number;
  totalSlides: number;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function SpeakerNotesDrawer({
  slide,
  slideIndex,
  totalSlides,
  isOpen,
  onToggle,
  onClose,
  onPrev,
  onNext,
}: SpeakerNotesDrawerProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const items = parseSpeakerNotes(slide.speakerNotes);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [slide.id]);

  if (!isOpen) {
    return (
      <div
        data-speaker-notes-ui="true"
        className="fixed bottom-3 right-3 z-40 print:hidden"
      >
        <button
          type="button"
          onClick={(event) => {
            event.currentTarget.blur();
            onToggle();
          }}
          aria-expanded={false}
          aria-controls="speaker-notes-panel"
          title="Show speaker notes (N)"
          className="flex items-center gap-2 rounded-full border border-white/15 bg-navy/85 px-3.5 py-2 font-body text-xs sm:text-sm font-medium text-white shadow-[0_6px_20px_rgba(3,45,96,0.32)] backdrop-blur-md transition-colors hover:bg-navy cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 text-[#7CC4FA]"
          >
            <path
              d="M4.5 3.5h11A1.5 1.5 0 0 1 17 5v10a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 15V5a1.5 1.5 0 0 1 1.5-1.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M6.5 7.5h7M6.5 10.5h7M6.5 13.5h4.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <span>Notes</span>
          <kbd className="rounded bg-white/12 px-1.5 py-0.5 font-mono text-[10px] leading-none text-white/80">
            N
          </kbd>
        </button>
      </div>
    );
  }

  return (
    <div
      data-speaker-notes-ui="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-6 sm:pb-4 print:hidden"
    >
      <section
        id="speaker-notes-panel"
        role="region"
        aria-label="Speaker notes"
        className="pointer-events-auto mx-auto max-w-4xl overflow-hidden rounded-xl border border-white/15 bg-navy/95 text-white shadow-[0_14px_44px_rgba(3,45,96,0.48)] backdrop-blur-md"
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.04] px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="shrink-0 rounded bg-primary/35 px-2 py-0.5 font-mono text-[11px] font-medium tracking-wider text-ice border border-primary/50">
              {slide.position} / {totalSlides}
            </span>
            <h2 className="truncate font-display text-sm sm:text-base font-semibold text-white">
              {slide.title}
            </h2>
            <span className="hidden sm:inline shrink-0 font-mono text-[11px] uppercase tracking-wider text-white/50">
              Speaker notes
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="mr-2 hidden md:inline font-mono text-[11px] text-white/55">
              ← → slide · N toggle · Esc close
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.blur();
                onPrev();
              }}
              disabled={slideIndex <= 0}
              aria-label="Previous slide"
              title="Previous slide (←)"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/12 bg-white/[0.06] text-white/85 transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <path
                  d="M10 3.5 5.5 8 10 12.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.blur();
                onNext();
              }}
              disabled={slideIndex >= totalSlides - 1}
              aria-label="Next slide"
              title="Next slide (→)"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/12 bg-white/[0.06] text-white/85 transition-colors hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <path
                  d="M6 3.5 10.5 8 6 12.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.currentTarget.blur();
                onClose();
              }}
              aria-label="Hide speaker notes"
              title="Hide speaker notes (Esc)"
              className="ml-1 flex h-7 items-center gap-1 rounded-md border border-white/12 bg-white/[0.06] px-2 font-body text-xs font-medium text-white/90 transition-colors hover:bg-white/15 cursor-pointer"
            >
              <span>Hide</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 16 16"
                fill="none"
                className="h-3.5 w-3.5"
              >
                <path
                  d="M4.5 4.5l7 7m0-7-7 7"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={bodyRef}
          className="max-h-[28vh] overflow-y-auto px-4 py-3 sm:px-5 sm:py-3.5 select-text font-body text-sm sm:text-[15px] leading-relaxed text-white/90"
        >
          {items.length === 0 ? (
            <p className="text-white/60 italic">
              No speaker notes for this slide yet.
            </p>
          ) : (
            <div className="space-y-2">
              {items.map((item, idx) =>
                item.kind === 'bullet' ? (
                  <div key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    />
                    <p className="m-0">{item.text}</p>
                  </div>
                ) : (
                  <p key={idx} className="m-0">
                    {item.text}
                  </p>
                ),
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
