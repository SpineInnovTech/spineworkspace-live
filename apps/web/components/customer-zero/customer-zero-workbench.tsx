"use client"

import { useMemo, useReducer, useState } from "react"
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  FileText,
  FolderKanban,
  Home,
  Layers3,
  LockKeyhole,
  PanelRightClose,
  PanelRightOpen,
  RadioTower,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react"
import { customerZeroSeed } from "@/lib/customer-zero/data"
import {
  filterWorkByDomain,
  initialWorkbenchState,
  selectContent,
  workbenchReducer,
} from "@/lib/customer-zero/state"
import { DOMAINS, type CustomerZeroSnapshot, type WorkbenchView } from "@/lib/customer-zero/types"
import styles from "./customer-zero-workbench.module.css"

interface CustomerZeroWorkbenchProps {
  embedded?: boolean
  snapshot?: CustomerZeroSnapshot
  initialView?: WorkbenchView
  initialDomain?: (typeof DOMAINS)[number]
  initialContentId?: string
  onApprovalDecision?: (decision: {
    approvalId: string
    decision: "approved" | "declined"
  }) => void
}

const VIEW_LABELS: Array<{
  id: WorkbenchView
  label: string
  icon: typeof Home
}> = [
  { id: "today", label: "Today", icon: Home },
  { id: "content", label: "Content Studio", icon: FileText },
  { id: "approvals", label: "Approval Queue", icon: ShieldCheck },
]

const STATE_LABELS = {
  ready: "Ready",
  review: "Review",
  blocked: "Needs decision",
  "in-progress": "In progress",
} as const

export function CustomerZeroWorkbench({
  embedded = false,
  snapshot = customerZeroSeed,
  initialView = "today",
  initialDomain = "All",
  initialContentId = "canonical-message-house",
  onApprovalDecision,
}: CustomerZeroWorkbenchProps) {
  const [state, dispatch] = useReducer(workbenchReducer, {
    ...initialWorkbenchState,
    view: initialView,
    domain: initialDomain,
    selectedContentId: initialContentId,
  })
  const [search, setSearch] = useState("")
  const [decisionNote, setDecisionNote] = useState<string | null>(null)

  const priorityWork = useMemo(() => {
    const filtered = filterWorkByDomain(snapshot, state.domain)
    const query = search.trim().toLowerCase()
    if (!query) return filtered

    return filtered.filter((item) =>
      [item.title, item.domain, item.source, item.evidence]
        .join(" ")
        .toLowerCase()
        .includes(query),
    )
  }, [search, snapshot, state.domain])

  const selectedContent =
    selectContent(snapshot, state.selectedContentId) ?? snapshot.content[0]
  const selectedApproval = snapshot.approvals.find(
    (approval) => approval.id === state.selectedApprovalId,
  )

  const setView = (view: WorkbenchView) => {
    dispatch({ type: "set-view", view })
    setDecisionNote(null)
  }

  const decide = (decision: "approved" | "declined") => {
    if (!selectedApproval) return
    onApprovalDecision?.({ approvalId: selectedApproval.id, decision })
    setDecisionNote(
      decision === "approved"
        ? "Approval recorded locally. External execution remains disabled until the Drive connector is authorized."
        : "The prepared action was declined. No external system was changed.",
    )
  }

  return (
    <section
      className={`${styles.frame} ${embedded ? styles.embedded : styles.browser}`}
      aria-label="Customer Zero Workbench application"
    >
      {embedded && (
        <aside className={styles.appRail} aria-label="Customer Zero navigation">
          <div className={styles.brandMark} aria-hidden="true">
            iW
          </div>
          <div className={styles.railDivider} />
          {VIEW_LABELS.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                type="button"
                className={`${styles.railButton} ${
                  state.view === item.id ? styles.railButtonActive : ""
                }`}
                onClick={() => setView(item.id)}
                aria-label={`Open ${item.label} from compact rail`}
                title={item.label}
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            )
          })}
          <div className={styles.railSpacer} />
          <div className={styles.railAvatar}>CZ</div>
        </aside>
      )}

      <div className={styles.workspace}>
        <header className={styles.header}>
          <div className={styles.headerIdentity}>
            <div className={styles.eyebrow}>
              <span className={styles.liveDot} />
              ChatGPT surface · seeded workspace
            </div>
            <h1>Customer Zero Workbench</h1>
            <p>How IntegrateWise is operating today</p>
          </div>

          <div className={styles.headerActions}>
            <label className={styles.search}>
              <Search size={16} aria-hidden="true" />
              <span className={styles.srOnly}>Search work</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search work and evidence"
              />
            </label>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => dispatch({ type: "toggle-twin" })}
              aria-label={state.twinOpen ? "Hide Twin" : "Show Twin"}
            >
              {state.twinOpen ? (
                <PanelRightClose size={17} aria-hidden="true" />
              ) : (
                <PanelRightOpen size={17} aria-hidden="true" />
              )}
              <span>{state.twinOpen ? "Hide Twin" : "Show Twin"}</span>
            </button>
          </div>
        </header>

        <div className={styles.body}>
          <nav className={styles.navigation} aria-label="Workbench views">
            <div>
              <p className={styles.navLabel}>Control board</p>
              {VIEW_LABELS.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.navItem} ${
                      state.view === item.id ? styles.navItemActive : ""
                    }`}
                    onClick={() => setView(item.id)}
                  >
                    <Icon size={17} aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.id === "approvals" && (
                      <span className={styles.navCount}>{snapshot.summary.approvals}</span>
                    )}
                  </button>
                )
              })}
            </div>

            <div>
              <p className={styles.navLabel}>Domain projection</p>
              <label className={styles.domainField}>
                <span>Domain</span>
                <select
                  aria-label="Domain"
                  value={state.domain}
                  onChange={(event) =>
                    dispatch({
                      type: "set-domain",
                      domain: event.target.value as (typeof DOMAINS)[number],
                    })
                  }
                >
                  {DOMAINS.map((domain) => (
                    <option key={domain} value={domain}>
                      {domain}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.modelCard}>
              <Layers3 size={18} aria-hidden="true" />
              <p>The Workbench is the surface.</p>
              <p>The Spine Network is the engine.</p>
              <strong>Continuity is the outcome.</strong>
            </div>
          </nav>

          <main className={styles.main}>
            {state.view === "today" && (
              <TodayView
                snapshot={snapshot}
                priorityWork={priorityWork}
                domain={state.domain}
                onReviewApproval={() =>
                  dispatch({
                    type: "select-approval",
                    approvalId: snapshot.approvals[0].id,
                  })
                }
                onOpenContent={() => setView("content")}
              />
            )}

            {state.view === "content" && (
              <ContentStudio
                snapshot={snapshot}
                selectedContent={selectedContent}
                onSelect={(contentId) =>
                  dispatch({ type: "select-content", contentId })
                }
              />
            )}

            {state.view === "approvals" && (
              <ApprovalQueue
                snapshot={snapshot}
                onSelect={(approvalId) =>
                  dispatch({ type: "select-approval", approvalId })
                }
              />
            )}
          </main>

          {state.twinOpen && <TwinPane snapshot={snapshot} />}
        </div>
      </div>

      {selectedApproval && (
        <ApprovalDialog
          approval={selectedApproval}
          decisionNote={decisionNote}
          onClose={() => {
            setDecisionNote(null)
            dispatch({ type: "close-approval" })
          }}
          onDecision={decide}
        />
      )}
    </section>
  )
}

function TodayView({
  snapshot,
  priorityWork,
  domain,
  onReviewApproval,
  onOpenContent,
}: {
  snapshot: CustomerZeroSnapshot
  priorityWork: CustomerZeroSnapshot["priorityWork"]
  domain: string
  onReviewApproval: () => void
  onOpenContent: () => void
}) {
  return (
    <div className={styles.viewStack}>
      <div className={styles.viewIntro}>
        <div>
          <p className={styles.kicker}>Cross-domain operating view</p>
          <h2>Decisions, evidence, and continuity in one surface</h2>
          <p>
            Triage has organized the current signals. Review what needs attention,
            inspect the evidence, and keep every consequential action governed.
          </p>
        </div>
        <button type="button" className={styles.primaryButton} onClick={onReviewApproval}>
          <ShieldCheck size={17} aria-hidden="true" />
          Review approval
        </button>
      </div>

      <div className={styles.stats}>
        <StatTile
          label="Priorities"
          value={snapshot.summary.priorities}
          detail="Across the company"
          icon={RadioTower}
        />
        <StatTile
          label="Pending approvals"
          value={snapshot.summary.approvals}
          detail="Human decision required"
          icon={LockKeyhole}
          emphasis
        />
        <StatTile
          label="Active domains"
          value={snapshot.summary.activeDomains}
          detail="One shared Spine"
          icon={FolderKanban}
        />
        <StatTile
          label="Continuity signals"
          value={snapshot.summary.continuitySignals}
          detail="Evidence-linked events"
          icon={Sparkles}
        />
      </div>

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <div>
            <p className={styles.kicker}>Priority queue</p>
            <h3>{domain === "All" ? "Work requiring attention" : `${domain} work`}</h3>
          </div>
          <span className={styles.countPill}>{priorityWork.length} items</span>
        </div>

        <div className={styles.workList}>
          {priorityWork.length === 0 ? (
            <div className={styles.emptyState}>
              <Search size={20} aria-hidden="true" />
              <p>No work matches this view.</p>
            </div>
          ) : (
            priorityWork.map((item) => (
              <article key={item.id} className={styles.workRow}>
                <span className={`${styles.stateDot} ${styles[`state_${item.state}`]}`} />
                <div className={styles.workTitle}>
                  <strong>{item.title}</strong>
                  <span>{item.evidence}</span>
                </div>
                <div className={styles.workMeta}>
                  <span>{item.domain}</span>
                  <span>{item.source}</span>
                </div>
                <div className={styles.workStatus}>
                  <span>{STATE_LABELS[item.state]}</span>
                  <small>{item.updated}</small>
                </div>
                <ChevronRight size={17} className={styles.rowArrow} aria-hidden="true" />
              </article>
            ))
          )}
        </div>
      </section>

      <section className={styles.splitCards}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <p className={styles.kicker}>Source readiness</p>
              <h3>Evidence available for demonstration</h3>
            </div>
          </div>
          <div className={styles.sourceGrid}>
            {snapshot.sources.map((source) => (
              <div key={source.id} className={styles.sourceChip}>
                <span className={styles.sourceIcon}>{source.name.slice(0, 1)}</span>
                <span>
                  <strong>{source.name}</strong>
                  <small>Seeded source</small>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className={`${styles.card} ${styles.contentCallout}`}>
          <div>
            <p className={styles.kicker}>Controlled content</p>
            <h3>Nine artifacts share one message house</h3>
            <p>
              The homepage, founder narrative, sales materials, launch series,
              demo, and calendar are versioned and ready for review.
            </p>
          </div>
          <button type="button" className={styles.textButton} onClick={onOpenContent}>
            Open Content Studio
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  )
}

function StatTile({
  label,
  value,
  detail,
  icon: Icon,
  emphasis = false,
}: {
  label: string
  value: number
  detail: string
  icon: typeof Home
  emphasis?: boolean
}) {
  return (
    <article className={`${styles.statTile} ${emphasis ? styles.statEmphasis : ""}`}>
      <div className={styles.statIcon}>
        <Icon size={18} aria-hidden="true" />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </article>
  )
}

function ContentStudio({
  snapshot,
  selectedContent,
  onSelect,
}: {
  snapshot: CustomerZeroSnapshot
  selectedContent: CustomerZeroSnapshot["content"][number]
  onSelect: (contentId: string) => void
}) {
  return (
    <div className={styles.contentStudio}>
      <div className={styles.contentLibrary}>
        <div className={styles.libraryHeader}>
          <p className={styles.kicker}>Content Studio</p>
          <h2>Controlled content library</h2>
          <p>One canonical model, nine governed deliverables.</p>
        </div>
        <div className={styles.contentList}>
          {snapshot.content.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`${styles.contentItem} ${
                selectedContent.id === item.id ? styles.contentItemActive : ""
              }`}
              onClick={() => onSelect(item.id)}
              aria-label={`${item.title}, ${item.version}`}
            >
              <span className={styles.contentType}>{item.type}</span>
              <strong>{item.title}</strong>
              <span className={styles.contentMeta}>
                {item.version} · {item.domain}
              </span>
            </button>
          ))}
        </div>
      </div>

      <article className={styles.contentPreview}>
        <div className={styles.previewHeader}>
          <div>
            <span className={styles.reviewPill}>Ready for review</span>
            <h2>{selectedContent.title}</h2>
            <p>{selectedContent.objective}</p>
          </div>
          <div className={styles.versionBadge}>{selectedContent.version}</div>
        </div>

        <dl className={styles.contentFacts}>
          <div>
            <dt>Audience</dt>
            <dd>{selectedContent.audience}</dd>
          </div>
          <div>
            <dt>Domain</dt>
            <dd>{selectedContent.domain}</dd>
          </div>
        </dl>

        <div className={styles.documentBody}>
          {selectedContent.sections.map((section) => (
            <section key={section.heading}>
              <h3>{section.heading}</h3>
              <p>{section.body}</p>
            </section>
          ))}
        </div>

        <div className={styles.nextAction}>
          <div>
            <span>Governed next action</span>
            <strong>{selectedContent.nextAction.action}</strong>
            <small>{selectedContent.nextAction.target}</small>
          </div>
          <button type="button" className={styles.primaryButton}>
            Prepare for approval
          </button>
        </div>
      </article>
    </div>
  )
}

function ApprovalQueue({
  snapshot,
  onSelect,
}: {
  snapshot: CustomerZeroSnapshot
  onSelect: (approvalId: string) => void
}) {
  return (
    <div className={styles.viewStack}>
      <div className={styles.viewIntro}>
        <div>
          <p className={styles.kicker}>Approval Queue</p>
          <h2>Human control points</h2>
          <p>
            Every proposed action is scoped to an exact target, version, and
            evidence set before execution can be considered.
          </p>
        </div>
      </div>

      {snapshot.approvals.map((approval) => (
        <button
          type="button"
          key={approval.id}
          className={styles.approvalCard}
          onClick={() => onSelect(approval.id)}
        >
          <div className={styles.approvalIcon}>
            <LockKeyhole size={20} aria-hidden="true" />
          </div>
          <div>
            <span className={styles.reviewPill}>Pending review</span>
            <h3>{approval.action}</h3>
            <p>{approval.target}</p>
          </div>
          <div className={styles.approvalVersion}>
            <strong>{approval.version}</strong>
            <span>{approval.evidence.length} evidence records</span>
          </div>
          <ChevronRight size={19} aria-hidden="true" />
        </button>
      ))}

      <div className={styles.governanceNote}>
        <ShieldCheck size={20} aria-hidden="true" />
        <div>
          <strong>Execution boundary</strong>
          <p>
            This workspace can review and record a decision locally. External
            provider writes remain disabled until the exact connector and authority
            are configured.
          </p>
        </div>
      </div>
    </div>
  )
}

function TwinPane({ snapshot }: { snapshot: CustomerZeroSnapshot }) {
  return (
    <aside className={styles.twin} aria-label="Twin">
      <div className={styles.twinHeader}>
        <div className={styles.twinAvatar}>
          <Bot size={20} aria-hidden="true" />
        </div>
        <div>
          <strong>Twin</strong>
          <span>Contextual Co-worker</span>
        </div>
        <span className={styles.groundedPill}>Spine grounded</span>
      </div>

      <div className={styles.twinBody}>
        <div className={styles.twinMessage}>
          <span className={styles.kicker}>Situation brief</span>
          <h3>{snapshot.twin.headline}</h3>
          <p>{snapshot.twin.summary}</p>
        </div>

        <div className={styles.evidenceBlock}>
          <div className={styles.blockTitle}>
            <RadioTower size={16} aria-hidden="true" />
            <strong>Evidence used</strong>
          </div>
          <ul>
            {snapshot.twin.evidence.map((evidence) => (
              <li key={evidence}>
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{evidence}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.twinAction}>
          <span>Recommended next action</span>
          <strong>{snapshot.twin.recommendedAction}</strong>
          <div>
            <LockKeyhole size={15} aria-hidden="true" />
            Human approval required
          </div>
        </div>

        <div className={styles.twinPrompt}>
          <Sparkles size={17} aria-hidden="true" />
          <span>Ask about this operating view…</span>
          <ArrowRight size={17} aria-hidden="true" />
        </div>
      </div>
    </aside>
  )
}

function ApprovalDialog({
  approval,
  decisionNote,
  onClose,
  onDecision,
}: {
  approval: CustomerZeroSnapshot["approvals"][number]
  decisionNote: string | null
  onClose: () => void
  onDecision: (decision: "approved" | "declined") => void
}) {
  return (
    <div className={styles.dialogBackdrop} role="presentation" onMouseDown={onClose}>
      <section
        className={styles.dialog}
        role="dialog"
        aria-label="Approval review"
        aria-modal="true"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className={styles.dialogHeader}>
          <div className={styles.approvalIcon}>
            <LockKeyhole size={21} aria-hidden="true" />
          </div>
          <div>
            <span className={styles.kicker}>Approval review</span>
            <h2>{approval.action}</h2>
          </div>
          <button
            type="button"
            className={styles.iconButton}
            onClick={onClose}
            aria-label="Close approval"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className={styles.dialogBody}>
          <div className={styles.approvalFacts}>
            <div>
              <span>Target</span>
              <strong>{approval.target}</strong>
            </div>
            <div>
              <span>Version</span>
              <strong>{approval.version}</strong>
            </div>
            <div>
              <span>Prepared by</span>
              <strong>{approval.preparedBy}</strong>
            </div>
            <div>
              <span>Prepared at</span>
              <strong>{approval.preparedAt}</strong>
            </div>
          </div>

          <div className={styles.dialogEvidence}>
            <div className={styles.blockTitle}>
              <RadioTower size={17} aria-hidden="true" />
              <strong>Supporting evidence</strong>
            </div>
            <ol>
              {approval.evidence.map((evidence, index) => (
                <li key={evidence}>
                  <span>{index + 1}</span>
                  <p>{evidence}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.warning}>
            <CircleAlert size={18} aria-hidden="true" />
            <p>
              This review uses seeded evidence. Recording approval here does not
              write to Drive; provider execution requires an authorized connector.
            </p>
          </div>

          {decisionNote && <div className={styles.decisionNote}>{decisionNote}</div>}
        </div>

        <footer className={styles.dialogFooter}>
          <button type="button" className={styles.secondaryButton} onClick={onClose}>
            Keep pending
          </button>
          <button
            type="button"
            className={styles.declineButton}
            onClick={() => onDecision("declined")}
          >
            Decline
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => onDecision("approved")}
          >
            <CheckCircle2 size={17} aria-hidden="true" />
            Approve intent
          </button>
        </footer>
      </section>
    </div>
  )
}
