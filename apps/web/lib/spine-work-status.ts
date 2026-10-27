/** UI task status on /workspace/tasks — maps to canonical spine.work_records.status. */
export type TaskUiStatus = "todo" | "in_progress" | "review" | "blocked" | "done";

export function mapTaskStatusToSpineStatus(status: TaskUiStatus): string {
  switch (status) {
    case "todo":
      return "ready";
    case "in_progress":
      return "in_progress";
    case "review":
      return "waiting_approval";
    case "blocked":
      return "blocked";
    case "done":
      return "done";
    default:
      return "ready";
  }
}
