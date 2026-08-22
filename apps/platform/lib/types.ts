export type ConnectorOrigin = "iw_direct" | "host_delegated" | "host_composed";
export type ConnectorState = "connected" | "available" | "degraded" | "unavailable";

export type ConnectorCategory =
  | "CRM"
  | "Messaging"
  | "Dev Tools"
  | "Storage"
  | "Finance"
  | "Productivity"
  | "Data"
  | "Support"
  | "MCP";

export type ConnectorType = "managed" | "mcp" | "oauth" | "api_key" | "custom";

export interface Connector {
  id: string;
  name: string;
  category: ConnectorCategory;
  type: ConnectorType;
  state: ConnectorState;
  origin: ConnectorOrigin | null;
  mcp: boolean;
}

export type ProposalState = "ALLOW_TO_PROPOSE" | "AWAIT_HUMAN_APPROVAL" | "HUMAN_APPROVED" | "DENY";

export interface PreProposalGate {
  authority: "pass" | "fail";
  scope: "pass" | "fail";
  policy: "pass" | "fail";
}

export interface PostProposalGate {
  risk: "low" | "medium" | "high";
  evidence: "complete" | "partial";
  confidence: number;
}

export interface Proposal {
  id: string;
  title: string;
  detail: string;
  capability: string;
  target: string;
  requestedBy: "Twin";
  requestedAt: string;
  pre: PreProposalGate;
  post: PostProposalGate;
  state: ProposalState;
}

export type BlockType = "heading" | "text" | "todo" | "callout" | "divider";

export interface Block {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean;
}

export interface SpineTool {
  name: string;
  badge: "read" | "write";
  description: string;
  example: string;
}
