"use client";

import type { KeyboardEvent } from "react";
import { useRef, useState } from "react";
import {
  Bot,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Clock3,
  Database,
  FileText,
  Flag,
  LockKeyhole,
  MessageSquareText,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";

import { BorderBeam } from "@/components/ui/border-beam";

const SCENES = [
  {
    id: "context",
    step: "01",
    tab: "Establish context",
    eyebrow: "One governed view",
    title: "The account story comes into view.",
    description:
      "Authorized records, evidence, goals and open questions are assembled around the decision without replacing their source systems.",
  },
  {
    id: "prepare",
    step: "02",
    tab: "Twin prepares",
    eyebrow: "Preparation with evidence",
    title: "The next step is prepared—not assumed.",
    description:
      "The Twin separates what the evidence supports from what is still uncertain, then prepares a proposal for review.",
  },
  {
    id: "review",
    step: "03",
    tab: "Human review",
    eyebrow: "Governed follow-through",
    title: "The responsible person decides.",
    description:
      "The proposed operation, affected records and rationale remain visible while Runtime evaluates authority and tracks the outcome.",
  },
] as const;

const CONTEXT_RECORDS = [
  {
    icon: Flag,
    label: "Customer rollout goal",
    detail: "Account plan",
    state: "Source referenced",
  },
  {
    icon: FileText,
    label: "Open integration commitment",
    detail: "Meeting notes",
    state: "Decision attached",
  },
  {
    icon: MessageSquareText,
    label: "Latest support update",
    detail: "Support system",
    state: "Evidence available",
  },
] as const;

function ContextScene() {
  return (
    <div className="ws-storyboard-grid">
      <section className="ws-storyboard-panel ws-storyboard-panel-main" aria-label="Permitted account evidence">
        <div className="ws-storyboard-panel-head">
          <div>
            <span>Permitted evidence</span>
            <strong>Account review context</strong>
          </div>
          <span className="ws-storyboard-badge">Source-linked</span>
        </div>
        <div className="ws-storyboard-records">
          {CONTEXT_RECORDS.map(({ icon: Icon, label, detail, state }) => (
            <article key={label} className="ws-storyboard-record">
              <span className="ws-storyboard-record-icon">
                <Icon size={15} />
              </span>
              <div>
                <strong>{label}</strong>
                <span>{detail}</span>
              </div>
              <small>{state}</small>
            </article>
          ))}
        </div>
      </section>
      <aside className="ws-storyboard-panel ws-storyboard-aside">
        <span className="ws-storyboard-aside-icon">
          <TriangleAlert size={17} />
        </span>
        <div>
          <span>Open question</span>
          <strong>Can the milestone still be met?</strong>
          <p>The latest update does not establish a verified delivery date.</p>
        </div>
        <span className="ws-storyboard-footnote">
          <Database size={13} /> Missing evidence stays visible
        </span>
      </aside>
    </div>
  );
}

function PrepareScene() {
  return (
    <div className="ws-storyboard-grid">
      <section className="ws-storyboard-panel ws-storyboard-panel-main ws-storyboard-twin">
        <div className="ws-storyboard-panel-head">
          <div className="ws-storyboard-twin-identity">
            <span className="ws-storyboard-record-icon">
              <Bot size={16} />
            </span>
            <div>
              <span>Spine Twin</span>
              <strong>Prepared from permitted context</strong>
            </div>
          </div>
          <span className="ws-storyboard-badge">Draft</span>
        </div>
        <blockquote>
          The open integration milestone may affect the planned rollout. The available updates do not confirm a revised delivery date. Ask the technical owner for a verified status before making a new customer commitment.
        </blockquote>
        <div className="ws-storyboard-source-row" aria-label="Evidence considered">
          <span>Account goal</span>
          <span>Open commitment</span>
          <span>Support update</span>
        </div>
      </section>
      <aside className="ws-storyboard-panel ws-storyboard-aside ws-storyboard-aside-blue">
        <span className="ws-storyboard-aside-icon">
          <ShieldCheck size={17} />
        </span>
        <div>
          <span>Proposed next step</span>
          <strong>Prepare an internal follow-up</strong>
          <p>The proposal remains within the Twin&rsquo;s delegated scope.</p>
        </div>
        <span className="ws-storyboard-footnote">
          <LockKeyhole size={13} /> Human decision required
        </span>
      </aside>
    </div>
  );
}

function ReviewScene() {
  return (
    <div className="ws-storyboard-grid">
      <section className="ws-storyboard-panel ws-storyboard-panel-main">
        <div className="ws-storyboard-panel-head">
          <div>
            <span>Review the proposal</span>
            <strong>Internal follow-up to the technical owner</strong>
          </div>
          <span className="ws-storyboard-badge ws-storyboard-badge-review">Approval required</span>
        </div>
        <dl className="ws-storyboard-review-list">
          <div>
            <dt>Target</dt>
            <dd>Technical owner</dd>
          </div>
          <div>
            <dt>Rationale</dt>
            <dd>Resolve missing milestone evidence</dd>
          </div>
          <div>
            <dt>Authority</dt>
            <dd>Designated account owner</dd>
          </div>
        </dl>
        <div className="ws-storyboard-decision-row" aria-label="Runtime decision states">
          <span>Allowed</span>
          <span className="is-current">Approval required</span>
          <span>Blocked</span>
        </div>
      </section>
      <aside className="ws-storyboard-panel ws-storyboard-aside">
        <span className="ws-storyboard-aside-icon">
          <Clock3 size={17} />
        </span>
        <div>
          <span>Outcome checkpoint</span>
          <strong>Not yet executed</strong>
          <p>Requested, approved, attempted and verified remain distinct.</p>
        </div>
        <span className="ws-storyboard-footnote">
          <CircleDot size={13} /> Result remains open
        </span>
      </aside>
    </div>
  );
}

export function WorkbenchHeroPreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const current = SCENES[activeIndex] ?? SCENES[0];

  function selectScene(index: number, moveFocus = false) {
    const next = (index + SCENES.length) % SCENES.length;
    setActiveIndex(next);
    if (moveFocus) tabRefs.current[next]?.focus();
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectScene(activeIndex + 1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectScene(activeIndex - 1, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectScene(0, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectScene(SCENES.length - 1, true);
    }
  }

  return (
    <div className="ws-product-stage" aria-label="Illustrative SpineWorkspace workflow">
      <BorderBeam size={300} duration={15} borderWidth={1.2} />

      <div className="ws-product-stage-toolbar">
        <div className="ws-preview-window-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="ws-product-stage-title">SpineWorkspace · Account review</span>
        <span className="ws-preview-label">Illustrative example · Fictional account</span>
      </div>

      <div
        className="ws-product-stage-tabs"
        role="tablist"
        aria-label="Illustrative workflow stages"
        onKeyDown={handleTabKeyDown}
      >
        {SCENES.map((scene, index) => {
          const active = index === activeIndex;
          return (
            <button
              key={scene.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`storyboard-tab-${scene.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`storyboard-panel-${scene.id}`}
              tabIndex={active ? 0 : -1}
              className={active ? "is-active" : ""}
              onClick={() => selectScene(index)}
            >
              <span>{scene.step}</span>
              {scene.tab}
            </button>
          );
        })}
      </div>

      <div className="ws-product-stage-shell">
        <aside className="ws-product-stage-sidebar" aria-hidden="true">
          <div className="ws-product-stage-brand">
            <span>S</span>
            <strong>Workbench</strong>
          </div>
          <nav>
            <span className="is-active">
              <Users size={14} /> My work
            </span>
            <span>
              <Database size={14} /> Accounts
            </span>
            <span>
              <Flag size={14} /> Commitments
            </span>
            <span>
              <ShieldCheck size={14} /> Approvals
            </span>
          </nav>
          <div className="ws-product-stage-scope">
            <LockKeyhole size={14} />
            <span>Role-aware view</span>
          </div>
        </aside>

        <div className="ws-product-stage-main">
          <header className="ws-product-stage-context">
            <div>
              <span>{current.eyebrow}</span>
              <h3>{current.title}</h3>
            </div>
            <span className="ws-product-stage-status">
              <ShieldCheck size={13} /> Governed
            </span>
          </header>

          <div
            id={`storyboard-panel-${current.id}`}
            role="tabpanel"
            aria-labelledby={`storyboard-tab-${current.id}`}
            className="ws-product-stage-scene"
          >
            {current.id === "context" ? <ContextScene /> : null}
            {current.id === "prepare" ? <PrepareScene /> : null}
            {current.id === "review" ? <ReviewScene /> : null}
          </div>
        </div>
      </div>

      <div className="ws-product-stage-caption" aria-live="polite">
        <p>
          <span>Scene {current.step}</span>
          {current.description}
        </p>
        <div className="ws-product-stage-controls">
          <button type="button" onClick={() => selectScene(activeIndex - 1)} aria-label="Previous scene">
            <ChevronLeft size={15} />
          </button>
          <span>{activeIndex + 1} / {SCENES.length}</span>
          <button type="button" onClick={() => selectScene(activeIndex + 1)} aria-label="Next scene">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
