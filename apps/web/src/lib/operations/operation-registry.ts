/**
 * Workspace Operations Registry
 *
 * Defines the operation families available per entity type.
 * The UI renders operations; the runtime resolves providers.
 *
 * Architecture:
 *   Operation → Domain Command → Capability → Connector → Provider
 *
 * The UI never knows about Gmail, Slack, or Zoom.
 * It only knows: Call, Email, Message, Meet.
 */

export type OperationFamily =
  | "communication"
  | "collaboration"
  | "productivity"
  | "documents"
  | "business"
  | "ai";

export type Operation = {
  id: string;
  label: string;
  icon: string;
  family: OperationFamily;
  /** Capability ID this operation maps to (resolved at runtime) */
  capabilityPattern: string;
  /** Input fields the operation needs (resolved dynamically) */
  inputFields: string[];
  /** Whether this operation requires approval before execution */
  requiresApproval: boolean;
};

export type EntityOperationSet = {
  entityType: string;
  operations: Operation[];
};

// ─── Operation Families ──────────────────────────────────────────────────────

const COMMUNICATION: Operation[] = [
  {
    id: "call",
    label: "Call",
    icon: "Phone",
    family: "communication",
    capabilityPattern: "*.call",
    inputFields: ["phone"],
    requiresApproval: false,
  },
  {
    id: "video_call",
    label: "Video Call",
    icon: "Video",
    family: "communication",
    capabilityPattern: "*.video_call",
    inputFields: ["email"],
    requiresApproval: false,
  },
  {
    id: "email",
    label: "Email",
    icon: "Mail",
    family: "communication",
    capabilityPattern: "*.email.send",
    inputFields: ["to", "subject", "body"],
    requiresApproval: false,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: "MessageCircle",
    family: "communication",
    capabilityPattern: "*.whatsapp.send",
    inputFields: ["phone", "message"],
    requiresApproval: false,
  },
  {
    id: "sms",
    label: "SMS",
    icon: "MessageSquare",
    family: "communication",
    capabilityPattern: "*.sms.send",
    inputFields: ["phone", "message"],
    requiresApproval: false,
  },
  {
    id: "slack_message",
    label: "Slack",
    icon: "Hash",
    family: "communication",
    capabilityPattern: "slack.message.send",
    inputFields: ["channel", "text"],
    requiresApproval: false,
  },
  {
    id: "schedule_meeting",
    label: "Schedule Meeting",
    icon: "Calendar",
    family: "communication",
    capabilityPattern: "*.calendar.event.create",
    inputFields: ["summary", "start", "end", "attendees"],
    requiresApproval: false,
  },
];

const COLLABORATION: Operation[] = [
  {
    id: "assign",
    label: "Assign",
    icon: "UserPlus",
    family: "collaboration",
    capabilityPattern: "*.assign",
    inputFields: ["assignee"],
    requiresApproval: false,
  },
  {
    id: "share",
    label: "Share",
    icon: "Share2",
    family: "collaboration",
    capabilityPattern: "*.share",
    inputFields: ["recipients", "message"],
    requiresApproval: false,
  },
  {
    id: "comment",
    label: "Comment",
    icon: "MessageSquare",
    family: "collaboration",
    capabilityPattern: "*.comment",
    inputFields: ["text"],
    requiresApproval: false,
  },
  {
    id: "request_review",
    label: "Request Review",
    icon: "Eye",
    family: "collaboration",
    capabilityPattern: "*.review.request",
    inputFields: ["reviewers", "message"],
    requiresApproval: false,
  },
];

const PRODUCTIVITY: Operation[] = [
  {
    id: "create_task",
    label: "Create Task",
    icon: "CheckSquare",
    family: "productivity",
    capabilityPattern: "*.task.create",
    inputFields: ["title", "description", "due_date", "assignee"],
    requiresApproval: false,
  },
  {
    id: "add_reminder",
    label: "Add Reminder",
    icon: "Bell",
    family: "productivity",
    capabilityPattern: "*.reminder.create",
    inputFields: ["title", "datetime"],
    requiresApproval: false,
  },
  {
    id: "schedule_followup",
    label: "Schedule Follow-up",
    icon: "Clock",
    family: "productivity",
    capabilityPattern: "*.followup.create",
    inputFields: ["title", "date", "notes"],
    requiresApproval: false,
  },
  {
    id: "bookmark",
    label: "Bookmark",
    icon: "Bookmark",
    family: "productivity",
    capabilityPattern: "*.bookmark",
    inputFields: [],
    requiresApproval: false,
  },
];

const DOCUMENTS: Operation[] = [
  {
    id: "upload",
    label: "Upload",
    icon: "Upload",
    family: "documents",
    capabilityPattern: "*.file.upload",
    inputFields: ["file"],
    requiresApproval: false,
  },
  {
    id: "attach",
    label: "Attach",
    icon: "Paperclip",
    family: "documents",
    capabilityPattern: "*.file.attach",
    inputFields: ["file"],
    requiresApproval: false,
  },
  {
    id: "generate_doc",
    label: "Generate",
    icon: "FileText",
    family: "documents",
    capabilityPattern: "*.document.generate",
    inputFields: ["template", "data"],
    requiresApproval: false,
  },
  {
    id: "export",
    label: "Export",
    icon: "Download",
    family: "documents",
    capabilityPattern: "*.export",
    inputFields: ["format"],
    requiresApproval: false,
  },
];

const BUSINESS: Operation[] = [
  {
    id: "create_opportunity",
    label: "Create Opportunity",
    icon: "TrendingUp",
    family: "business",
    capabilityPattern: "*.opportunity.create",
    inputFields: ["name", "amount", "stage"],
    requiresApproval: false,
  },
  {
    id: "create_ticket",
    label: "Create Ticket",
    icon: "Ticket",
    family: "business",
    capabilityPattern: "*.ticket.create",
    inputFields: ["subject", "description", "priority"],
    requiresApproval: false,
  },
  {
    id: "generate_proposal",
    label: "Generate Proposal",
    icon: "FileText",
    family: "business",
    capabilityPattern: "*.proposal.generate",
    inputFields: ["type", "context"],
    requiresApproval: true,
  },
  {
    id: "generate_quote",
    label: "Generate Quote",
    icon: "DollarSign",
    family: "business",
    capabilityPattern: "*.quote.generate",
    inputFields: ["items", "notes"],
    requiresApproval: true,
  },
  {
    id: "escalate",
    label: "Escalate",
    icon: "AlertTriangle",
    family: "business",
    capabilityPattern: "*.escalate",
    inputFields: ["reason", "severity"],
    requiresApproval: false,
  },
  {
    id: "approve",
    label: "Approve",
    icon: "CheckCircle",
    family: "business",
    capabilityPattern: "*.approve",
    inputFields: ["decision", "notes"],
    requiresApproval: false,
  },
  {
    id: "close",
    label: "Close",
    icon: "XCircle",
    family: "business",
    capabilityPattern: "*.close",
    inputFields: ["reason", "outcome"],
    requiresApproval: false,
  },
];

const AI: Operation[] = [
  {
    id: "summarize",
    label: "Summarize",
    icon: "Brain",
    family: "ai",
    capabilityPattern: "*.ai.summarize",
    inputFields: [],
    requiresApproval: false,
  },
  {
    id: "analyze",
    label: "Analyze",
    icon: "BarChart",
    family: "ai",
    capabilityPattern: "*.ai.analyze",
    inputFields: ["focus"],
    requiresApproval: false,
  },
  {
    id: "draft_reply",
    label: "Draft Reply",
    icon: "PenTool",
    family: "ai",
    capabilityPattern: "*.ai.draft",
    inputFields: ["context", "tone"],
    requiresApproval: false,
  },
  {
    id: "recommend_next",
    label: "Recommend Next Action",
    icon: "Lightbulb",
    family: "ai",
    capabilityPattern: "*.ai.recommend",
    inputFields: [],
    requiresApproval: false,
  },
];

// ─── Entity Operation Sets ───────────────────────────────────────────────────

const ALL_OPERATIONS = [
  ...COMMUNICATION,
  ...COLLABORATION,
  ...PRODUCTIVITY,
  ...DOCUMENTS,
  ...BUSINESS,
  ...AI,
];

const ENTITY_OPERATION_MAP: Record<string, string[]> = {
  // Contacts / People
  contact: [
    "call",
    "video_call",
    "email",
    "whatsapp",
    "sms",
    "slack_message",
    "schedule_meeting",
    "create_task",
    "add_reminder",
    "share",
    "summarize",
    "recommend_next",
  ],
  person: [
    "call",
    "video_call",
    "email",
    "whatsapp",
    "sms",
    "slack_message",
    "schedule_meeting",
    "create_task",
    "add_reminder",
    "share",
    "summarize",
    "recommend_next",
  ],

  // Accounts / Companies
  account: [
    "email",
    "slack_message",
    "schedule_meeting",
    "create_task",
    "create_opportunity",
    "generate_proposal",
    "generate_quote",
    "assign",
    "share",
    "analyze",
    "summarize",
    "recommend_next",
  ],

  // Opportunities / Deals
  opportunity: [
    "email",
    "slack_message",
    "schedule_meeting",
    "create_task",
    "generate_proposal",
    "generate_quote",
    "approve",
    "close",
    "escalate",
    "assign",
    "share",
    "analyze",
    "summarize",
    "recommend_next",
  ],
  deal: [
    "email",
    "slack_message",
    "schedule_meeting",
    "create_task",
    "generate_proposal",
    "generate_quote",
    "approve",
    "close",
    "escalate",
    "assign",
    "share",
    "analyze",
    "summarize",
    "recommend_next",
  ],

  // Tasks
  task: [
    "email",
    "slack_message",
    "comment",
    "assign",
    "request_review",
    "add_reminder",
    "schedule_followup",
    "close",
    "summarize",
  ],

  // Tickets
  ticket: [
    "email",
    "slack_message",
    "comment",
    "assign",
    "escalate",
    "close",
    "create_task",
    "summarize",
    "recommend_next",
  ],

  // Engagements / Communications
  engagement: ["email", "slack_message", "comment", "share", "summarize"],

  // Documents
  document: ["upload", "attach", "generate_doc", "export", "share", "comment", "summarize"],

  // Events / Meetings
  event: ["email", "slack_message", "comment", "share", "schedule_meeting"],
  calendar_event: ["email", "slack_message", "comment", "share", "schedule_meeting"],

  // Projects
  project: [
    "email",
    "slack_message",
    "create_task",
    "assign",
    "share",
    "generate_proposal",
    "analyze",
    "summarize",
    "recommend_next",
  ],

  // Risks
  risk: [
    "email",
    "slack_message",
    "create_task",
    "escalate",
    "assign",
    "approve",
    "analyze",
    "summarize",
    "recommend_next",
  ],
  risk_register: [
    "email",
    "slack_message",
    "create_task",
    "escalate",
    "assign",
    "approve",
    "analyze",
    "summarize",
    "recommend_next",
  ],

  // Insights
  generated_insight: ["share", "comment", "create_task", "assign", "analyze", "summarize"],

  // Vendors
  vendor: [
    "email",
    "slack_message",
    "schedule_meeting",
    "create_ticket",
    "generate_proposal",
    "generate_quote",
    "approve",
    "close",
    "analyze",
    "summarize",
  ],

  // Contracts
  contract: [
    "email",
    "slack_message",
    "comment",
    "approve",
    "close",
    "generate_doc",
    "export",
    "summarize",
  ],

  // Invoices
  invoice: ["email", "slack_message", "approve", "export", "summarize"],

  // Campaigns (Marketing)
  campaign: ["email", "slack_message", "share", "analyze", "summarize", "recommend_next"],

  // Leads
  lead: [
    "call",
    "email",
    "whatsapp",
    "sms",
    "slack_message",
    "schedule_meeting",
    "create_task",
    "create_opportunity",
    "assign",
    "summarize",
    "recommend_next",
  ],

  // Default fallback
  _default: ["email", "slack_message", "create_task", "share", "summarize", "recommend_next"],
};

// ─── Public API ──────────────────────────────────────────────────────────────

/**
 * Get available operations for an entity type.
 * Returns operation definitions — the runtime resolves providers.
 */
export function getOperationsForEntityType(entityType: string): Operation[] {
  const operationIds = ENTITY_OPERATION_MAP[entityType] || ENTITY_OPERATION_MAP._default;
  return operationIds
    .map((id) => ALL_OPERATIONS.find((op) => op.id === id))
    .filter(Boolean) as Operation[];
}

/**
 * Get all operations for a given family.
 */
export function getOperationsByFamily(family: OperationFamily): Operation[] {
  return ALL_OPERATIONS.filter((op) => op.family === family);
}

/**
 * Get all operation families.
 */
export function getOperationFamilies(): OperationFamily[] {
  return ["communication", "collaboration", "productivity", "documents", "business", "ai"];
}

/**
 * Find an operation by ID.
 */
export function getOperationById(id: string): Operation | undefined {
  return ALL_OPERATIONS.find((op) => op.id === id);
}

/**
 * Get all registered entity types that have operations.
 */
export function getRegisteredEntityTypes(): string[] {
  return Object.keys(ENTITY_OPERATION_MAP).filter((k) => k !== "_default");
}
