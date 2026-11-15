export interface ContinuityRunView {
  id: string;
  title: string;
  description: string;
  meta: string;
}

export function mapContinuityRuns(body: unknown): ContinuityRunView[] {
  if (!body || typeof body !== "object") return [];
  const runs = (body as { runs?: unknown }).runs;
  if (!Array.isArray(runs)) return [];
  return runs.flatMap((row) => {
    if (!row || typeof row !== "object") return [];
    const run = row as Record<string, unknown>;
    if (typeof run.run_id !== "string" || typeof run.work_id !== "string") return [];
    return [
      {
        id: run.run_id,
        title: typeof run.capability_id === "string" ? run.capability_id : "Continuity run",
        description: `Work ${run.work_id}`,
        meta: typeof run.reconciliation_state === "string" ? run.reconciliation_state : "recorded",
      },
    ];
  });
}
