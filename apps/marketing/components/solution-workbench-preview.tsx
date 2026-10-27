"use client";

import {
  BarChart3,
  Bot,
  FileText,
  LayoutDashboard,
  Network,
  ShieldCheck,
  Table2,
} from "lucide-react";
import {
  solutionDomainBento,
  type SolutionDomain,
} from "@/lib/solution-domain-views";

export type { SolutionDomain };

/**
 * Domain-aware Workbench BENTO GRID for the five Solutions pages and the
 * /demo walkthrough.
 *
 * Added scope (22 Oct): instead of the full sidebar + long view rail + record
 * table, each team's preview is a bento grid of its KEY Workbench views —
 * 6 tiles (Technical Account Success: 4), exact catalog view names in catalog
 * order, never "All Work". One larger tile is the team's main view; a trailing
 * "+N more views" tile names the real remaining count. The view labels come
 * from `lib/solution-domain-views.ts`, which reads the real
 * `@spineworkspace/workbench-config` catalog (identical to the IA workbook's
 * 'L1 Existing' sheet).
 *
 * Each tile carries the view name plus ONE abstract placeholder shape — no
 * records, names, numbers or metrics (zero-fixture canon). The grid keeps the
 * "Illustrative view" label. Varied tile sizes at ≥960px (real bento); a clean
 * one/two-column stack on small screens. Animation is gated behind
 * prefers-reduced-motion in CSS.
 */

/** Abstract placeholder shapes, assigned per tile position for visual variety.
 *  None of these render data — they are layout shapes only. */
type TileShape = "rows" | "kpis" | "chart" | "graph" | "doc" | "twin";

function TileArt({ shape }: { shape: TileShape }) {
  switch (shape) {
    case "kpis":
      return (
        <div className="ws-bento-art ws-bento-kpis grid flex-1 grid-cols-2 gap-3 [&>span]:flex [&>span]:min-h-16 [&>span]:flex-col [&>span]:justify-center [&>span]:gap-2 [&>span]:rounded-lg [&>span]:bg-[#EBF7FF] [&>span]:p-3 [&_i]:h-1.5 [&_i]:w-2/3 [&_i]:rounded [&_i]:bg-[#CBE5FA] [&_b]:text-[#526479]" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>
              <i />
              <b>&mdash;</b>
            </span>
          ))}
        </div>
      );
    case "chart":
      return (
        <div className="ws-bento-art ws-bento-chart flex h-16 items-end gap-2 border-b border-[#D6E8F8] [&>span]:flex-1 [&>span]:rounded-t [&>span]:bg-[#CBE5FA]" aria-hidden="true">
          {[46, 70, 58, 82, 64, 74].map((h, i) => (
            <span style={{ height: `${h}%` }} key={i} />
          ))}
        </div>
      );
    case "graph":
      return (
        <div className="ws-bento-art ws-bento-graph relative h-16 rounded-lg bg-[#F4F9FD] [&>i]:absolute [&>i]:h-3 [&>i]:w-3 [&>i]:rounded-full [&>i]:bg-[#8CBAE8]" aria-hidden="true">
          <i className="ws-bento-graph-core left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ring-4 ring-[#D6E8F8]" />
          <i className="ws-bento-graph-node ws-bento-graph-node-1 left-4 top-3" />
          <i className="ws-bento-graph-node ws-bento-graph-node-2 right-4 top-2" />
          <i className="ws-bento-graph-node ws-bento-graph-node-3 bottom-2 right-1/4" />
        </div>
      );
    case "doc":
      return (
        <div className="ws-bento-art ws-bento-doc grid gap-2 rounded-lg bg-[#F4F9FD] p-3 [&>i]:block [&>i]:h-1.5 [&>i]:w-3/4 [&>i]:rounded [&>i]:bg-[#CBE5FA] [&>i:first-child]:w-full [&>i:last-child]:w-1/2" aria-hidden="true">
          <i className="ws-bento-line ws-bento-line-lg" />
          <i className="ws-bento-line" />
          <i className="ws-bento-line" />
          <i className="ws-bento-line ws-bento-line-sm" />
        </div>
      );
    case "twin":
      return (
        <div className="ws-bento-art ws-bento-twin space-y-3" aria-hidden="true">
          <span className="ws-bento-twin-msg grid gap-2 rounded-lg bg-[#EBF7FF] p-3 [&>i]:h-1.5 [&>i]:rounded [&>i]:bg-[#CBE5FA] [&>i:last-child]:w-2/3">
            <i />
            <i className="ws-bento-line-sm" />
          </span>
          <span className="ws-bento-twin-review flex items-center gap-1.5 text-xs text-[#526479]">
            <ShieldCheck size={12} /> Awaiting review
          </span>
        </div>
      );
    case "rows":
    default:
      return (
        <div className="ws-bento-art ws-bento-rows grid gap-2 rounded-lg bg-[#F4F9FD] p-2" aria-hidden="true">
          <span className="ws-bento-rows-head h-1.5 w-1/2 rounded bg-[#CBE5FA]" />
          {[0, 1, 2].map((i) => (
            <span className="ws-bento-rows-row grid grid-cols-3 gap-2 [&>i]:h-1.5 [&>i]:rounded [&>i]:bg-[#D6E8F8]" key={i}>
              <i className="ws-preview-ghost ws-preview-ghost-0" />
              <i className="ws-preview-ghost ws-preview-ghost-1" />
              <i className="ws-preview-ghost ws-preview-ghost-2" />
            </span>
          ))}
        </div>
      );
  }
}

/** Small icon beside each tile title (decorative; reflects the shape family). */
function tileIcon(shape: TileShape) {
  switch (shape) {
    case "kpis":
      return LayoutDashboard;
    case "chart":
      return BarChart3;
    case "graph":
      return Network;
    case "doc":
      return FileText;
    case "twin":
      return Bot;
    case "rows":
    default:
      return Table2;
  }
}

/** Deterministic shape per tile index, so the grid reads as varied but stable.
 *  The MAIN tile always gets the richest "kpis" summary shape. */
const NON_MAIN_SHAPES: TileShape[] = ["rows", "chart", "graph", "doc", "twin", "rows"];

export function SolutionWorkbenchPreview({ domain }: { domain: SolutionDomain }) {
  const { tiles, remaining } = solutionDomainBento(domain);

  let nonMainIndex = 0;
  return (
    <div className="ws-bento min-w-0 text-[#082B5E]" aria-label="Illustrative Workbench views for this team">
      <div className="ws-bento-top mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[#D6E8F8] pb-4 text-sm font-semibold">
        <div className="ws-preview-window-dots flex gap-1.5 [&>span]:h-2 [&>span]:w-2 [&>span]:rounded-full [&>span]:bg-[#CBE5FA]" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span>SpineWorkspace · Key Workbench views</span>
        <span className="ws-preview-label text-xs font-normal text-[#526479] sm:ml-auto">Illustrative view · no live data</span>
      </div>

      <div className="ws-bento-grid grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => {
          const shape: TileShape = tile.isMain
            ? "kpis"
            : NON_MAIN_SHAPES[nonMainIndex++ % NON_MAIN_SHAPES.length];
          const Icon = tileIcon(shape);
          return (
            <article
              className={`ws-bento-tile flex min-h-36 min-w-0 flex-col gap-4 rounded-xl border border-[#D6E8F8] bg-white p-4 ${tile.isMain ? tiles.length === 1 ? "ws-bento-tile-main sm:col-span-2 lg:col-span-4" : "ws-bento-tile-main sm:col-span-2 lg:row-span-2" : ""}`}
              key={tile.label}
            >
              <header className="ws-bento-tile-head flex items-start gap-2">
                <span className="ws-bento-tile-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EBF7FF] text-[#0055B8]">
                  <Icon size={14} aria-hidden />
                </span>
                <h3 className="ws-bento-tile-name min-w-0 text-sm font-semibold leading-snug">{tile.label}</h3>
              </header>
              <TileArt shape={shape} />
            </article>
          );
        })}

        {remaining > 0 ? (
          <article className="ws-bento-tile ws-bento-tile-more flex min-h-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#8CBAE8] bg-[#F4F9FD] p-4 text-sm text-[#526479] [&>strong]:text-xl [&>strong]:text-[#082B5E]" aria-label={`${remaining} more views`}>
            <strong>+{remaining}</strong>
            <span>more views</span>
          </article>
        ) : null}
      </div>
    </div>
  );
}
