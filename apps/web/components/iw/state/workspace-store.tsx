"use client";

import * as React from "react";
import {
  DEPARTMENTS,
  DEPT_MAP,
  ROLE_TO_DEPARTMENT,
  type DepartmentId,
} from "@/components/iw/config/department-schema";
import {
  createIdempotencyKey,
  createRuntimeId,
  createTraceId,
  type CommandJournalEntry,
  type ProjectionCursor,
  type ProjectionDeliveryResult,
  type ProjectionEvent,
  type WorkbenchCommand,
  type WorkbenchCommandTarget,
} from "@/components/iw/state/runtime-contracts";

/* ------------------------------------------------------------------ *
 * Types
 * ------------------------------------------------------------------ */

export type EntityKind = "account" | "deal" | "ticket" | "project" | "incident" | "campaign";

export type TwinSuggestion = {
  id: string;
  title: string;
  detail: string;
  source: string;
  capability?: string;
  tone: "insight" | "risk" | "action";
};

export type TimelineEvent = {
  id: string;
  actor: string;
  action: string;
  time: string;
  channel: "crm" | "email" | "support" | "billing" | "calendar" | "docs" | "twin";
};

export type LinkedRecord = {
  id: string;
  kind: "email" | "meeting" | "document" | "task" | "invoice" | "ticket";
  label: string;
  meta: string;
};

export type WorkspaceEntity = {
  id: string;
  kind: EntityKind;
  name: string;
  subtitle: string;
  owner: string;
  stage: string;
  health: number;
  value?: string;
  fields: { label: string; value: string; editable?: boolean }[];
  timeline: TimelineEvent[];
  linked: LinkedRecord[];
  suggestions: TwinSuggestion[];
};

export type Note = {
  id: string;
  title: string;
  body: string;
  tags: string[];
  updatedAt: number;
  archived: boolean;
  scope: "private" | "shared";
};

export type WorkspaceView = {
  id: string;
  departmentId?: DepartmentId;
  name: string;
  description: string;
  owner: string;
  status: "live" | "draft";
  entityIds: string[];
  linkedArticleIds: string[];
  connectorCategories: string[];
  primaryMetric: string;
  updatedAt: number;
};

export type Article = {
  id: string;
  departmentId?: DepartmentId;
  title: string;
  domain: string;
  owner: string;
  body: string;
  summary: string;
  status: "canonical" | "review" | "draft";
  updatedAt: number;
  sources: string[];
  linkedEntityIds: string[];
  embeddedViewIds: string[];
};

export type ActiveContext = {
  kind: "workspace" | "view" | "page" | "entity";
  id: string;
  label: string;
  description: string;
};

export type ContextSuggestion = TwinSuggestion & {
  entityId: string;
  entityName: string;
};

export type ContextLinkedRecord = LinkedRecord & {
  entityId: string;
  entityName: string;
};

export type ContextTimelineEvent = TimelineEvent & {
  entityId: string;
  entityName: string;
};

type State = {
  role: string;
  department: DepartmentId;
  entities: WorkspaceEntity[];
  views: WorkspaceView[];
  notes: Note[];
  articles: Article[];
  openEntityId: string | null;
  activeContext: ActiveContext;
  twinDismissed: string[];
};

type Action =
  | { type: "set-role"; role: string }
  | { type: "set-active-context"; context: ActiveContext }
  | { type: "open-entity"; id: string }
  | { type: "close-entity" }
  | { type: "update-entity-field"; entityId: string; label: string; value: string }
  | { type: "advance-stage"; entityId: string; stage: string }
  | { type: "add-timeline"; entityId: string; event: TimelineEvent }
  | { type: "dismiss-twin"; id: string }
  | { type: "apply-twin"; entityId: string; suggestionId: string }
  | { type: "add-note"; note: Note }
  | { type: "update-note"; id: string; patch: Partial<Note> }
  | { type: "delete-note"; id: string }
  | { type: "add-article"; article: Article }
  | { type: "update-article"; id: string; patch: Partial<Article> };

type CommandOptimisticAction = Exclude<
  Action,
  | { type: "set-role" }
  | { type: "set-active-context" }
  | { type: "open-entity" }
  | { type: "close-entity" }
>;

export type WorkbenchCommandIntent<T = unknown> = {
  commandType: string;
  projectionId: string;
  payload: T;
  target?: WorkbenchCommandTarget;
  expectedVersion?: string;
  optimisticActions?: CommandOptimisticAction[];
};

export type WorkbenchCommandResult<T = unknown> = {
  command: WorkbenchCommand<T>;
  accepted: boolean;
  delivery: ProjectionDeliveryResult;
};

export type ProjectionRuntimeStatus = "loading" | "ready" | "stale" | "error";

/* ------------------------------------------------------------------ *
 * Seed data
 * ------------------------------------------------------------------ */

const now = Date.now();

const seedEntities: WorkspaceEntity[] = [
  {
    id: "acme",
    kind: "account",
    name: "Acme Corp",
    subtitle: "Enterprise · Manufacturing · $84K ARR",
    owner: "Arya Kapoor",
    stage: "Renewal",
    health: 64,
    value: "$84K",
    fields: [
      { label: "ARR", value: "$84,000", editable: true },
      { label: "Renewal Date", value: "Sep 14, 2026", editable: true },
      { label: "Segment", value: "Enterprise", editable: true },
      { label: "Primary Contact", value: "Dana Whitfield (VP Ops)", editable: true },
      { label: "Champion Status", value: "At risk — low engagement", editable: true },
    ],
    timeline: [
      {
        id: "t1",
        actor: "Support",
        action: "Ticket volume rose 40% in 14 days",
        time: "2h ago",
        channel: "support",
      },
      {
        id: "t2",
        actor: "Dana Whitfield",
        action: "Opened renewal proposal but did not reply",
        time: "Yesterday",
        channel: "email",
      },
      {
        id: "t3",
        actor: "Twin",
        action: "Flagged renewal risk based on usage decline",
        time: "Yesterday",
        channel: "twin",
      },
      {
        id: "t4",
        actor: "Billing",
        action: "Q2 invoice paid 12 days late",
        time: "3 days ago",
        channel: "billing",
      },
    ],
    linked: [
      {
        id: "l1",
        kind: "email",
        label: "Re: Renewal terms for FY27",
        meta: "Dana Whitfield · unread reply",
      },
      { id: "l2", kind: "meeting", label: "QBR — Acme Corp", meta: "Scheduled Aug 3, 10:00" },
      { id: "l3", kind: "document", label: "Acme renewal proposal v2", meta: "Edited 2 days ago" },
      {
        id: "l4",
        kind: "ticket",
        label: "API latency on bulk export",
        meta: "Priority: High · open",
      },
      { id: "l5", kind: "invoice", label: "INV-2041 · Q2 subscription", meta: "Paid late" },
    ],
    suggestions: [
      {
        id: "acme-renewal-risk",
        title: "Renewal at risk",
        detail:
          "Usage down 22% and support tickets up 40%. Draft a save-play with a success-plan review before the Aug 3 QBR.",
        source: "Usage + Support signals",
        capability: "renewal.plan.generate",
        tone: "risk",
      },
      {
        id: "acme-champion-disengaged",
        title: "Champion disengaged",
        detail:
          "Dana opened the proposal but has not replied in 6 days. Twin can draft a re-engagement email referencing their Q2 goals.",
        source: "Email · CRM memory",
        capability: "email.draft",
        tone: "action",
      },
      {
        id: "acme-late-payment-pattern",
        title: "Late payment pattern",
        detail: "Q2 invoice paid 12 days late — consider looping finance into the renewal motion.",
        source: "Billing",
        tone: "insight",
      },
    ],
  },
  {
    id: "globex",
    kind: "account",
    name: "Globex",
    subtitle: "Enterprise · SaaS · $120K ARR",
    owner: "Arya Kapoor",
    stage: "Negotiation",
    health: 91,
    value: "$120K",
    fields: [
      { label: "ARR", value: "$120,000", editable: true },
      { label: "Renewal Date", value: "Jan 9, 2027", editable: true },
      { label: "Segment", value: "Enterprise", editable: true },
      { label: "Primary Contact", value: "Marco Feld (Director)", editable: true },
      { label: "Expansion Signal", value: "Strong — evaluating add-on", editable: true },
    ],
    timeline: [
      {
        id: "t1",
        actor: "Marco Feld",
        action: "Asked about the analytics add-on pricing",
        time: "4h ago",
        channel: "email",
      },
      {
        id: "t2",
        actor: "Twin",
        action: "Detected expansion intent in latest thread",
        time: "4h ago",
        channel: "twin",
      },
      {
        id: "t3",
        actor: "Product",
        action: "Analytics feature adoption at 78%",
        time: "2 days ago",
        channel: "crm",
      },
    ],
    linked: [
      {
        id: "l1",
        kind: "email",
        label: "Analytics add-on — pricing question",
        meta: "Marco Feld · needs reply",
      },
      { id: "l2", kind: "meeting", label: "Expansion review", meta: "Proposed Aug 6" },
      { id: "l3", kind: "document", label: "Globex expansion one-pager", meta: "Draft" },
    ],
    suggestions: [
      {
        id: "globex-expansion-opportunity",
        title: "Expansion opportunity",
        detail:
          "Analytics adoption at 78% and Marco is asking about add-on pricing. Twin can assemble an expansion proposal from usage data.",
        source: "Product + Email",
        capability: "expansion.proposal.generate",
        tone: "action",
      },
      {
        id: "globex-high-health-low-touch",
        title: "High health, low touch",
        detail:
          "Health is 91 but last exec touch was 40 days ago. Schedule a proactive check-in to protect the relationship.",
        source: "CRM memory",
        tone: "insight",
      },
    ],
  },
  {
    id: "umbrella",
    kind: "account",
    name: "Umbrella Ltd",
    subtitle: "Mid-Market · Healthcare · $95K ARR",
    owner: "Arya Kapoor",
    stage: "Discovery",
    health: 48,
    value: "$95K",
    fields: [
      { label: "ARR", value: "$95,000", editable: true },
      { label: "Renewal Date", value: "Aug 28, 2026", editable: true },
      { label: "Segment", value: "Mid-Market", editable: true },
      { label: "Primary Contact", value: "Vacant — champion left", editable: true },
      { label: "Risk Level", value: "Critical", editable: true },
    ],
    timeline: [
      {
        id: "t1",
        actor: "Twin",
        action: "Champion departure detected via email bounce",
        time: "1 day ago",
        channel: "twin",
      },
      {
        id: "t2",
        actor: "Support",
        action: "No tickets in 30 days (disengagement)",
        time: "5 days ago",
        channel: "support",
      },
    ],
    linked: [
      { id: "l1", kind: "task", label: "Identify new champion at Umbrella", meta: "Due in 3 days" },
      { id: "l2", kind: "meeting", label: "Save-play call", meta: "Not scheduled" },
    ],
    suggestions: [
      {
        id: "umbrella-champion-left-critical",
        title: "Champion left — critical",
        detail:
          "Primary contact email is bouncing and renewal is 30 days out. Launch a multi-threading save-play immediately.",
        source: "Email · Governance",
        capability: "save_play.launch",
        tone: "risk",
      },
    ],
  },
];

const seedNotes: Note[] = [
  {
    id: "n1",
    title: "Renewal negotiation approach",
    body: "Lead with value realized, anchor on outcomes not discount. For enterprise, involve finance early on multi-year terms.",
    tags: ["renewals", "playbook"],
    updatedAt: now - 3600_000,
    archived: false,
    scope: "private",
  },
  {
    id: "n2",
    title: "Ideas for Twin prompts",
    body: 'Ask your Twin to cluster support tickets by theme before QBRs. Request a "risk brief" per account each Monday.',
    tags: ["twin", "productivity"],
    updatedAt: now - 86_400_000,
    archived: false,
    scope: "private",
  },
  {
    id: "n3",
    title: "Q3 personal goals",
    body: "Improve activation metrics, deepen governance fluency, keep pipeline hygiene above 95%.",
    tags: ["goals"],
    updatedAt: now - 3 * 86_400_000,
    archived: false,
    scope: "private",
  },
];

const defaultEntityIdsByDepartment: Record<DepartmentId, string[]> = {
  executive: ["acme", "globex", "umbrella"],
  "customer-success": ["acme", "globex", "umbrella"],
  sales: ["acme", "globex"],
  support: ["acme", "umbrella"],
  "project-management": ["globex", "umbrella"],
  marketing: ["globex"],
  "business-operations": ["acme", "umbrella"],
  technology: ["globex", "umbrella"],
  finance: ["acme", "umbrella"],
  hr: ["globex"],
  legal: ["acme"],
  personal: ["globex"],
};

function buildDepartmentSeedView(dept: (typeof DEPARTMENTS)[number], index: number): WorkspaceView {
  const linkedArticleId = `dept-${dept.id}-brief`;
  return {
    id: `dept-${dept.id}-lens`,
    departmentId: dept.id,
    name: `${dept.workbenchLabel} lens`,
    description: `Role-routed operational lens for ${dept.workbenchLabel.toLowerCase()}, aligned to the current industry and connected tool stack.`,
    owner: "Twin",
    status: "live",
    entityIds: defaultEntityIdsByDepartment[dept.id],
    linkedArticleIds: [linkedArticleId],
    connectorCategories: Array.from(new Set(dept.tools.map((tool) => tool.category))),
    primaryMetric: dept.primaryMetrics[0]
      ? `${dept.primaryMetrics[0].label}: ${dept.primaryMetrics[0].value}`
      : `${dept.tabs.length} active lenses`,
    updatedAt: now - (index + 1) * 20 * 60_000,
  };
}

function buildDepartmentSeedArticle(dept: (typeof DEPARTMENTS)[number], index: number): Article {
  return {
    id: `dept-${dept.id}-brief`,
    departmentId: dept.id,
    title: `${dept.workbenchLabel} weekly brief`,
    domain: dept.workbenchLabel,
    owner: "Twin",
    body: `This narrative page tracks the current operating story for ${dept.workbenchLabel.toLowerCase()}. It embeds the projection lens, highlights what Twin surfaced, and gives the user a place to capture decisions that can be proposed back into governed operational truth.`,
    summary: `Prepared page for ${dept.workbenchLabel.toLowerCase()} with live embeds, source context, and a projection-specific operating narrative.`,
    status: "draft",
    updatedAt: now - (index + 1) * 35 * 60_000,
    sources: dept.tools.slice(0, 3).map((tool) => tool.name),
    linkedEntityIds: defaultEntityIdsByDepartment[dept.id],
    embeddedViewIds: [`dept-${dept.id}-lens`],
  };
}

const seedViews: WorkspaceView[] = [
  {
    id: "renewal-risk-board",
    departmentId: "customer-success",
    name: "Renewal risk board",
    description:
      "At-risk renewals combining product adoption, support load, late billing signals, and champion health.",
    owner: "Arya Kapoor",
    status: "live",
    entityIds: ["acme", "umbrella"],
    linkedArticleIds: ["a2"],
    connectorCategories: ["CRM", "Support", "Billing"],
    primaryMetric: "2 accounts need intervention",
    updatedAt: now - 45 * 60_000,
  },
  {
    id: "expansion-radar",
    departmentId: "sales",
    name: "Expansion radar",
    description:
      "Commercial expansion lens over usage, stakeholder engagement, and pipeline momentum.",
    owner: "Arya Kapoor",
    status: "live",
    entityIds: ["globex"],
    linkedArticleIds: ["a4"],
    connectorCategories: ["CRM", "Product", "Email"],
    primaryMetric: "$120K expansion ready",
    updatedAt: now - 2 * 60 * 60_000,
  },
  {
    id: "qbr-prep",
    departmentId: "customer-success",
    name: "QBR prep",
    description:
      "Meeting-prep view that stages linked records, open commitments, and draft narrative for executive reviews.",
    owner: "Arya Kapoor",
    status: "live",
    entityIds: ["acme", "globex"],
    linkedArticleIds: ["a1"],
    connectorCategories: ["Calendar", "Docs", "CRM"],
    primaryMetric: "2 briefs ready for review",
    updatedAt: now - 5 * 60_000,
  },
  {
    id: "champion-watch",
    departmentId: "customer-success",
    name: "Champion watch",
    description:
      "Draft lens for accounts with decaying executive sponsorship or champion turnover.",
    owner: "Twin",
    status: "draft",
    entityIds: ["acme", "umbrella"],
    linkedArticleIds: ["a2"],
    connectorCategories: ["Email", "Calendar", "CRM"],
    primaryMetric: "2 sponsor gaps flagged",
    updatedAt: now - 6 * 60 * 60_000,
  },
];

const seedArticles: Article[] = [
  {
    id: "a1",
    departmentId: "customer-success",
    title: "QBR prep narrative — Acme & Globex",
    domain: "Customer Success",
    owner: "Elena Ruiz",
    status: "draft",
    updatedAt: now - 90 * 60_000,
    sources: ["CS Ops", "Calendar", "Product"],
    linkedEntityIds: ["acme", "globex"],
    embeddedViewIds: ["qbr-prep", "expansion-radar"],
    summary:
      "Draft page that combines executive context, meeting goals, open commitments, and embedded QBR prep views.",
    body: "Open with business outcomes delivered this quarter, then cover active risks, commercial upside, and the next committed milestone for each account. Embed the QBR prep view so the live work list stays current while the narrative evolves.",
  },
  {
    id: "a2",
    departmentId: "customer-success",
    title: "Renewal escalation procedure",
    domain: "Customer Success",
    owner: "Priya Sharma",
    status: "canonical",
    updatedAt: now - 6 * 86_400_000,
    sources: ["CS Leadership", "Governance"],
    linkedEntityIds: ["acme", "umbrella"],
    embeddedViewIds: ["renewal-risk-board", "champion-watch"],
    summary:
      "Canonical recovery page for any account that drops below renewal safety thresholds or loses a key champion.",
    body: "When health drops below 60 within 90 days of renewal, escalate to the pod lead, loop in the exec sponsor, and open a save-play with a documented recovery plan. Twin can propose the plan, but every external action stays governed before execution.",
  },
  {
    id: "a3",
    departmentId: "business-operations",
    title: "Connector certification checklist",
    domain: "Marketplace",
    owner: "Dev Patel",
    status: "review",
    updatedAt: now - 10 * 86_400_000,
    sources: ["Platform"],
    linkedEntityIds: [],
    embeddedViewIds: [],
    summary: "Review-stage page for connector release governance and publication readiness.",
    body: "Security review, rate-limit handling, schema mapping validation, sandbox test suite, and governance sign-off before a connector is published.",
  },
  {
    id: "a4",
    departmentId: "sales",
    title: "Expansion brief — Globex analytics add-on",
    domain: "Sales",
    owner: "Arya Kapoor",
    status: "review",
    updatedAt: now - 2 * 60 * 60_000,
    sources: ["CRM", "Product", "Email"],
    linkedEntityIds: ["globex"],
    embeddedViewIds: ["expansion-radar"],
    summary:
      "Working page for a commercial expansion proposal assembled from usage and stakeholder intent signals.",
    body: "Globex has crossed 78% adoption on analytics-adjacent workflows and asked for pricing details. Use this page to shape the expansion narrative, attach pricing options, and keep the embedded expansion view live during deal review.",
  },
];

const departmentSeedViews = DEPARTMENTS.map(buildDepartmentSeedView);
const departmentSeedArticles = DEPARTMENTS.map(buildDepartmentSeedArticle);

const homeContext: ActiveContext = {
  kind: "workspace",
  id: "home",
  label: "Home",
  description: "Start from a routed view or page and let Twin assemble the surrounding context.",
};

const initialState: State = {
  role: "Customer Success Manager",
  department: "customer-success",
  entities: seedEntities,
  views: [...seedViews, ...departmentSeedViews],
  notes: seedNotes,
  articles: [...seedArticles, ...departmentSeedArticles],
  openEntityId: null,
  activeContext: homeContext,
  twinDismissed: [],
};

const DEFAULT_RUNTIME_TENANT_ID = "tenant-demo";
const DEFAULT_RUNTIME_WORKSPACE_ID = "workspace-one";
const DEFAULT_RUNTIME_USER_ID = "local-user";
const COMMAND_JOURNAL_LIMIT = 60;

function buildAuthorizedProjectionIds(state: State) {
  const projectionIds = new Set<string>([
    "workspace.home",
    "workspace.views",
    "workspace.pages",
    "workspace.entities",
    `workspace.${state.department}`,
  ]);
  for (const view of state.views) projectionIds.add(`my-work.${view.id}`);
  for (const article of state.articles) projectionIds.add(`page.${article.id}`);
  for (const entity of state.entities) projectionIds.add(`entity.${entity.id}`);
  return projectionIds;
}

function upsertProjectionCursor(
  previous: Record<string, ProjectionCursor>,
  next: ProjectionCursor
): Record<string, ProjectionCursor> {
  return { ...previous, [next.projectionId]: next };
}

function withStaleProjectionIds(previous: string[], projectionId: string) {
  return previous.includes(projectionId) ? previous : [...previous, projectionId];
}

function removeStaleProjectionId(previous: string[], projectionId: string) {
  return previous.filter((item) => item !== projectionId);
}

function trimCommandJournal(journal: CommandJournalEntry[]) {
  return journal.slice(0, COMMAND_JOURNAL_LIMIT);
}

/* ------------------------------------------------------------------ *
 * Reducer
 * ------------------------------------------------------------------ */

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "set-role": {
      const department = ROLE_TO_DEPARTMENT[action.role] ?? state.department;
      return { ...state, role: action.role, department };
    }
    case "set-active-context":
      return { ...state, activeContext: action.context };
    case "open-entity": {
      const entity = state.entities.find((item) => item.id === action.id);
      if (!entity) return state;
      return {
        ...state,
        openEntityId: action.id,
        activeContext: {
          kind: "entity",
          id: entity.id,
          label: entity.name,
          description: entity.subtitle,
        },
      };
    }
    case "close-entity":
      return { ...state, openEntityId: null, activeContext: homeContext };
    case "update-entity-field":
      return {
        ...state,
        entities: state.entities.map((e) =>
          e.id === action.entityId
            ? {
                ...e,
                fields: e.fields.map((f) =>
                  f.label === action.label ? { ...f, value: action.value } : f
                ),
              }
            : e
        ),
      };
    case "advance-stage":
      return {
        ...state,
        entities: state.entities.map((e) =>
          e.id === action.entityId ? { ...e, stage: action.stage } : e
        ),
      };
    case "add-timeline":
      return {
        ...state,
        entities: state.entities.map((e) =>
          e.id === action.entityId ? { ...e, timeline: [action.event, ...e.timeline] } : e
        ),
      };
    case "dismiss-twin":
      return { ...state, twinDismissed: [...state.twinDismissed, action.id] };
    case "apply-twin": {
      const entity = state.entities.find((e) => e.id === action.entityId);
      const suggestion = entity?.suggestions.find((s) => s.id === action.suggestionId);
      if (!entity || !suggestion) return state;
      const event: TimelineEvent = {
        id: `tw-${Date.now()}`,
        actor: "Twin",
        action: `Executed: ${suggestion.capability ?? suggestion.title}`,
        time: "just now",
        channel: "twin",
      };
      return {
        ...state,
        twinDismissed: [...state.twinDismissed, action.suggestionId],
        entities: state.entities.map((e) =>
          e.id === action.entityId ? { ...e, timeline: [event, ...e.timeline] } : e
        ),
      };
    }
    case "add-note":
      return { ...state, notes: [action.note, ...state.notes] };
    case "update-note":
      return {
        ...state,
        notes: state.notes.map((n) =>
          n.id === action.id ? { ...n, ...action.patch, updatedAt: Date.now() } : n
        ),
      };
    case "delete-note":
      return { ...state, notes: state.notes.filter((n) => n.id !== action.id) };
    case "add-article":
      return { ...state, articles: [action.article, ...state.articles] };
    case "update-article":
      return {
        ...state,
        articles: state.articles.map((a) =>
          a.id === action.id ? { ...a, ...action.patch, updatedAt: Date.now() } : a
        ),
      };
    default:
      return state;
  }
}

/* ------------------------------------------------------------------ *
 * Context
 * ------------------------------------------------------------------ */

type Store = State & {
  dispatch: React.Dispatch<Action>;
  department: DepartmentId;
  openEntity: WorkspaceEntity | null;
  allRoles: string[];
  currentProjectionId: string;
  activeEntities: WorkspaceEntity[];
  activeArticles: Article[];
  activeViews: WorkspaceView[];
  activeLinkedRecords: ContextLinkedRecord[];
  activeTimeline: ContextTimelineEvent[];
  activeSuggestions: ContextSuggestion[];
  pendingSuggestions: ContextSuggestion[];
  projectionCursors: Record<string, ProjectionCursor>;
  projectionStatus: Record<string, ProjectionRuntimeStatus>;
  staleProjectionIds: string[];
  commandJournal: CommandJournalEntry[];
  receiveProjectionEvent: <T = unknown>(event: ProjectionEvent<T>) => ProjectionDeliveryResult;
  clearProjectionStale: (projectionId: string) => void;
  sendCommand: <T = unknown>(
    intent: WorkbenchCommandIntent<T>
  ) => Promise<WorkbenchCommandResult<T>>;
};

const WorkspaceContext = React.createContext<Store | null>(null);

function uniqueById<T extends { id: string }>(items: T[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, initialState);
  const [projectionCursors, setProjectionCursors] = React.useState<
    Record<string, ProjectionCursor>
  >({});
  const [projectionStatus, setProjectionStatus] = React.useState<
    Record<string, ProjectionRuntimeStatus>
  >({});
  const [staleProjectionIds, setStaleProjectionIds] = React.useState<string[]>([]);
  const [commandJournal, setCommandJournal] = React.useState<CommandJournalEntry[]>([]);
  const receivedEventIdsRef = React.useRef<Set<string>>(new Set());
  const projectionCursorsRef = React.useRef<Record<string, ProjectionCursor>>({});

  const openEntity = state.entities.find((e) => e.id === state.openEntityId) ?? null;
  const allRoles = React.useMemo(() => Object.keys(ROLE_TO_DEPARTMENT), []);

  React.useEffect(() => {
    projectionCursorsRef.current = projectionCursors;
  }, [projectionCursors]);
  const pendingSuggestions = React.useMemo<ContextSuggestion[]>(
    () =>
      state.entities.flatMap((entity) =>
        entity.suggestions
          .filter((suggestion) => !state.twinDismissed.includes(suggestion.id))
          .map((suggestion) => ({
            ...suggestion,
            entityId: entity.id,
            entityName: entity.name,
          }))
      ),
    [state.entities, state.twinDismissed]
  );
  const activeEntityIds = React.useMemo(() => {
    if (openEntity) return [openEntity.id];
    if (state.activeContext.kind === "view") {
      return state.views.find((view) => view.id === state.activeContext.id)?.entityIds ?? [];
    }
    if (state.activeContext.kind === "page") {
      return (
        state.articles.find((article) => article.id === state.activeContext.id)?.linkedEntityIds ??
        []
      );
    }
    return [];
  }, [openEntity, state.activeContext, state.views, state.articles]);
  const activeEntities = React.useMemo(
    () => state.entities.filter((entity) => activeEntityIds.includes(entity.id)),
    [state.entities, activeEntityIds]
  );
  const activeArticles = React.useMemo(() => {
    if (state.activeContext.kind === "page") {
      const current = state.articles.find((article) => article.id === state.activeContext.id);
      if (!current) return [];
      return uniqueById([
        current,
        ...state.articles.filter(
          (article) =>
            article.id !== current.id &&
            article.linkedEntityIds.some((entityId) => current.linkedEntityIds.includes(entityId))
        ),
      ]);
    }
    return state.articles.filter((article) =>
      article.linkedEntityIds.some((entityId) => activeEntityIds.includes(entityId))
    );
  }, [state.activeContext, state.articles, activeEntityIds]);
  const activeViews = React.useMemo(() => {
    const embeddedViewIds =
      state.activeContext.kind === "page"
        ? (state.articles.find((article) => article.id === state.activeContext.id)
            ?.embeddedViewIds ?? [])
        : [];
    return uniqueById(
      state.views.filter(
        (view) =>
          embeddedViewIds.includes(view.id) ||
          view.entityIds.some((entityId) => activeEntityIds.includes(entityId))
      )
    );
  }, [state.views, state.activeContext, state.articles, activeEntityIds]);
  const activeLinkedRecords = React.useMemo<ContextLinkedRecord[]>(
    () =>
      activeEntities.flatMap((entity) =>
        entity.linked.map((record) => ({
          ...record,
          entityId: entity.id,
          entityName: entity.name,
        }))
      ),
    [activeEntities]
  );
  const activeTimeline = React.useMemo<ContextTimelineEvent[]>(
    () =>
      activeEntities.flatMap((entity) =>
        entity.timeline.map((event) => ({
          ...event,
          entityId: entity.id,
          entityName: entity.name,
        }))
      ),
    [activeEntities]
  );
  const activeSuggestions = React.useMemo(
    () => pendingSuggestions.filter((suggestion) => activeEntityIds.includes(suggestion.entityId)),
    [pendingSuggestions, activeEntityIds]
  );

  const currentProjectionId = React.useMemo(() => {
    if (openEntity) return `entity.${openEntity.id}`;
    switch (state.activeContext.kind) {
      case "view":
        return `my-work.${state.activeContext.id}`;
      case "page":
        return `page.${state.activeContext.id}`;
      case "entity":
        return `entity.${state.activeContext.id}`;
      default:
        return "workspace.home";
    }
  }, [openEntity, state.activeContext]);

  const clearProjectionStale = React.useCallback((projectionId: string) => {
    setStaleProjectionIds((previous) => removeStaleProjectionId(previous, projectionId));
    setProjectionStatus((previous) => ({ ...previous, [projectionId]: "ready" }));
    setProjectionCursors((previous) => {
      const existing = previous[projectionId];
      if (!existing || !existing.stale) return previous;
      const next = upsertProjectionCursor(previous, {
        ...existing,
        stale: false,
        updatedAt: Date.now(),
      });
      projectionCursorsRef.current = next;
      return next;
    });
  }, []);

  const receiveProjectionEvent = React.useCallback(
    <T,>(event: ProjectionEvent<T>): ProjectionDeliveryResult => {
      const projectionId = event.projectionId;
      const baseResult = {
        projectionId,
        eventId: event.eventId,
      };

      const authorizedProjectionIds = buildAuthorizedProjectionIds(state);
      if (!authorizedProjectionIds.has(projectionId)) {
        setProjectionStatus((previous) => ({ ...previous, [projectionId]: "error" }));
        return { ...baseResult, status: "unauthorized", rehydrateRequired: false };
      }

      if (receivedEventIdsRef.current.has(event.eventId)) {
        return { ...baseResult, status: "duplicate", rehydrateRequired: false };
      }

      const currentCursor = projectionCursorsRef.current[projectionId];
      const lastSequence = currentCursor?.lastSequence ?? 0;
      if (event.sequence <= lastSequence) {
        return { ...baseResult, status: "invalid-sequence", rehydrateRequired: false };
      }

      const hasSequenceGap =
        event.sequence > lastSequence + 1 &&
        event.operation !== "snapshot" &&
        event.operation !== "rehydrate";
      if (hasSequenceGap) {
        const staleCursor: ProjectionCursor = {
          projectionId,
          projectionVersion: event.projectionVersion,
          lastSequence,
          stale: true,
          updatedAt: Date.now(),
        };
        setProjectionCursors((previous) => {
          const next = upsertProjectionCursor(previous, staleCursor);
          projectionCursorsRef.current = next;
          return next;
        });
        setProjectionStatus((previous) => ({ ...previous, [projectionId]: "stale" }));
        setStaleProjectionIds((previous) => withStaleProjectionIds(previous, projectionId));
        return { ...baseResult, status: "stale-gap", rehydrateRequired: true };
      }

      receivedEventIdsRef.current.add(event.eventId);
      const nextCursor: ProjectionCursor = {
        projectionId,
        projectionVersion: event.projectionVersion,
        lastSequence: event.sequence,
        stale: event.operation === "invalidate",
        updatedAt: Date.now(),
      };
      setProjectionCursors((previous) => {
        const next = upsertProjectionCursor(previous, nextCursor);
        projectionCursorsRef.current = next;
        return next;
      });

      if (event.operation === "invalidate") {
        setProjectionStatus((previous) => ({ ...previous, [projectionId]: "stale" }));
        setStaleProjectionIds((previous) => withStaleProjectionIds(previous, projectionId));
        return { ...baseResult, status: "applied", rehydrateRequired: true };
      }

      if (event.operation === "snapshot" || event.operation === "rehydrate") {
        clearProjectionStale(projectionId);
      } else {
        setProjectionStatus((previous) => ({ ...previous, [projectionId]: "ready" }));
      }

      return { ...baseResult, status: "applied", rehydrateRequired: false };
    },
    [clearProjectionStale, state]
  );

  const sendCommand = React.useCallback(
    async <T,>(intent: WorkbenchCommandIntent<T>): Promise<WorkbenchCommandResult<T>> => {
      const command: WorkbenchCommand<T> = {
        commandId: createRuntimeId("cmd"),
        commandType: intent.commandType,
        tenantId: DEFAULT_RUNTIME_TENANT_ID,
        workspaceId: DEFAULT_RUNTIME_WORKSPACE_ID,
        userId: DEFAULT_RUNTIME_USER_ID,
        projectionId: intent.projectionId,
        target: intent.target,
        payload: intent.payload,
        idempotencyKey: createIdempotencyKey(
          intent.commandType,
          intent.projectionId,
          DEFAULT_RUNTIME_USER_ID
        ),
        expectedVersion: intent.expectedVersion,
        traceId: createTraceId(),
        issuedAt: new Date().toISOString(),
      };

      const queuedEntry: CommandJournalEntry = {
        commandId: command.commandId,
        commandType: command.commandType,
        projectionId: command.projectionId,
        traceId: command.traceId,
        idempotencyKey: command.idempotencyKey,
        status: "queued",
        issuedAt: Date.now(),
      };
      setCommandJournal((previous) => trimCommandJournal([queuedEntry, ...previous]));
      setCommandJournal((previous) =>
        trimCommandJournal(
          previous.map((entry) =>
            entry.commandId === command.commandId ? { ...entry, status: "sent" } : entry
          )
        )
      );

      if (intent.optimisticActions && intent.optimisticActions.length > 0) {
        intent.optimisticActions.forEach((action) => dispatch(action));
      }

      const nextSequence =
        (projectionCursorsRef.current[intent.projectionId]?.lastSequence ?? 0) + 1;
      const outcomeEvent: ProjectionEvent<{ commandId: string; commandType: string }> = {
        eventId: createRuntimeId("evt"),
        eventType: "workbench.command.accepted",
        projectionId: intent.projectionId,
        projectionVersion: intent.expectedVersion ?? "1",
        tenantId: command.tenantId,
        workspaceId: command.workspaceId,
        userId: command.userId,
        sequence: nextSequence,
        occurredAt: new Date().toISOString(),
        operation: "update",
        entityType: intent.target?.entityType,
        entityId: intent.target?.entityId,
        payload: {
          commandId: command.commandId,
          commandType: command.commandType,
        },
        traceId: command.traceId,
      };
      const delivery = receiveProjectionEvent(outcomeEvent);
      const accepted = delivery.status === "applied";

      setCommandJournal((previous) =>
        trimCommandJournal(
          previous.map((entry) =>
            entry.commandId === command.commandId
              ? {
                  ...entry,
                  status: accepted ? "applied" : "rejected",
                  error: accepted ? undefined : delivery.status,
                }
              : entry
          )
        )
      );

      return { command, accepted, delivery };
    },
    [dispatch, receiveProjectionEvent]
  );

  React.useEffect(() => {
    if (projectionCursorsRef.current[currentProjectionId]) return;

    setProjectionStatus((previous) => ({ ...previous, [currentProjectionId]: "loading" }));

    receiveProjectionEvent({
      eventId: createRuntimeId("evt"),
      eventType: "workbench.projection.snapshot",
      projectionId: currentProjectionId,
      projectionVersion: "1",
      tenantId: DEFAULT_RUNTIME_TENANT_ID,
      workspaceId: DEFAULT_RUNTIME_WORKSPACE_ID,
      userId: DEFAULT_RUNTIME_USER_ID,
      sequence: 1,
      occurredAt: new Date().toISOString(),
      operation: "snapshot",
      payload: {},
      traceId: createTraceId(),
    });
  }, [currentProjectionId, receiveProjectionEvent]);

  const value: Store = {
    ...state,
    dispatch,
    openEntity,
    allRoles,
    currentProjectionId,
    activeEntities,
    activeArticles,
    activeViews,
    activeLinkedRecords,
    activeTimeline,
    activeSuggestions,
    pendingSuggestions,
    projectionCursors,
    projectionStatus,
    staleProjectionIds,
    commandJournal,
    receiveProjectionEvent,
    clearProjectionStale,
    sendCommand,
  };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = React.useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}

export function useDepartment() {
  const { department } = useWorkspace();
  return DEPT_MAP[department];
}

export { DEPARTMENTS, DEPT_MAP };
