import type { StatusTone } from "@/components/patterns/status-badge";
import type {
  ActivationStepStatus,
  ApprovalStatus,
  ConnectionStatus,
  OodaStage,
  PipelineStageStatus,
  WorkbenchItemPriority,
  WorkbenchItemState,
} from "@/lib/data/types";

export const connectionStatusMeta: Record<ConnectionStatus, { label: string; tone: StatusTone }> = {
  not_connected: { label: "Not connected", tone: "neutral" },
  authorizing: { label: "Authorizing", tone: "info" },
  connected: { label: "Connected", tone: "success" },
  hydrating: { label: "Hydrating", tone: "brand" },
  action_required: { label: "Action required", tone: "warning" },
  error: { label: "Error", tone: "error" },
};

export const pipelineStageStatusMeta: Record<PipelineStageStatus, { label: string; tone: StatusTone }> = {
  pending: { label: "Pending", tone: "neutral" },
  active: { label: "In progress", tone: "brand" },
  complete: { label: "Complete", tone: "success" },
  error: { label: "Error", tone: "error" },
};

export const approvalStatusMeta: Record<ApprovalStatus, { label: string; tone: StatusTone }> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  rejected: { label: "Rejected", tone: "error" },
  escalated: { label: "Escalated", tone: "info" },
};

export const activationStepStatusMeta: Record<ActivationStepStatus, { label: string; tone: StatusTone }> = {
  pending: { label: "Pending", tone: "neutral" },
  ready: { label: "Ready", tone: "info" },
  in_progress: { label: "In progress", tone: "brand" },
  complete: { label: "Complete", tone: "success" },
  blocked: { label: "Blocked", tone: "error" },
};

export const workbenchStateMeta: Record<WorkbenchItemState, { label: string; tone: StatusTone }> = {
  open: { label: "Open", tone: "info" },
  in_progress: { label: "In progress", tone: "brand" },
  waiting: { label: "Waiting", tone: "warning" },
  done: { label: "Done", tone: "success" },
};

export const workbenchPriorityMeta: Record<WorkbenchItemPriority, { label: string; tone: StatusTone }> = {
  low: { label: "Low", tone: "neutral" },
  normal: { label: "Normal", tone: "info" },
  high: { label: "High", tone: "warning" },
  urgent: { label: "Urgent", tone: "error" },
};

/** Twin's reasoning loop: Observe → Orient → Decide → Act. */
export const oodaStageMeta: Record<OodaStage, { label: string; description: string; tone: StatusTone }> = {
  observe: { label: "Observe", description: "Raw signal read from the Spine", tone: "neutral" },
  orient: { label: "Orient", description: "Contextualized against workspace history", tone: "info" },
  decide: { label: "Decide", description: "A course of action is proposed", tone: "warning" },
  act: { label: "Act", description: "Ready for a governed capability to execute", tone: "brand" },
};
