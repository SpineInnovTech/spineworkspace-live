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
import { BorderBeam } from "@/components/ui/border-beam";
import { MagicCard } from "@/components/ui/magic-card";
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
        <div className="ws-bento-art ws-bento-kpis" aria-hidden="true">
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
        <div className="ws-bento-art ws-bento-chart" aria-hidden="true">
          {[46, 70, 58, 82, 64, 74].map((h, i) => (
            <span style={{ height: `${h}%` }} key={i} />
          ))}
        </div>
      );
    case "graph":
      return (
        <div className="ws-bento-art ws-bento-graph" aria-hidden="true">
          <i className="ws-bento-graph-core" />
          <i className="ws-bento-graph-node ws-bento-graph-node-1" />
          <i className="ws-bento-graph-node ws-bento-graph-node-2" />
          <i className="ws-bento-graph-node ws-bento-graph-node-3" />
        </div>
      );
    case "doc":
      return (
        <div className="ws-bento-art ws-bento-doc" aria-hidden="true">
          <i className="ws-bento-line ws-bento-line-lg" />
          <i className="ws-bento-line" />
          <i className="ws-bento-line" />
          <i className="ws-bento-line ws-bento-line-sm" />
        </div>
      );
    case "twin":
      return (
        <div className="ws-bento-art ws-bento-twin" aria-hidden="true">
          <span className="ws-bento-twin-msg">
            <i />
            <i className="ws-bento-line-sm" />
          </span>
          <span className="ws-bento-twin-review">
            <ShieldCheck size={12} /> Awaiting review
          </span>
        </div>
      );
    case "rows":
    default:
      return (
        <div className="ws-bento-art ws-bento-rows" aria-hidden="true">
          <span className="ws-bento-rows-head" />
          {[0, 1, 2].map((i) => (
            <span className="ws-bento-rows-row" key={i}>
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
    <div className="ws-bento" aria-label="Illustrative Workbench views for this team">
      <BorderBeam size={300} duration={17} borderWidth={1.2} />
      <div className="ws-bento-top">
        <div className="ws-preview-window-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span>SpineWorkspace · Key Workbench views</span>
        <span className="ws-preview-label">Illustrative view · no live data</span>
      </div>

      <div className="ws-bento-grid">
        {tiles.map((tile) => {
          const shape: TileShape = tile.isMain
            ? "kpis"
            : NON_MAIN_SHAPES[nonMainIndex++ % NON_MAIN_SHAPES.length];
          const Icon = tileIcon(shape);
          return (
            <MagicCard
              className={`ws-bento-tile ${tile.isMain ? "ws-bento-tile-main" : ""}`}
              innerClassName="ws-bento-tile-inner"
              key={tile.label}
            >
              <header className="ws-bento-tile-head">
                <span className="ws-bento-tile-icon">
                  <Icon size={14} aria-hidden />
                </span>
                <h3 className="ws-bento-tile-name">{tile.label}</h3>
              </header>
              <TileArt shape={shape} />
            </MagicCard>
          );
        })}

        {remaining > 0 ? (
          <MagicCard
            className="ws-bento-tile ws-bento-tile-more"
            innerClassName="ws-bento-tile-inner"
            aria-label={`${remaining} more views`}
          >
            <strong>+{remaining}</strong>
            <span>more views</span>
          </MagicCard>
        ) : null}
      </div>
    </div>
  );
}
