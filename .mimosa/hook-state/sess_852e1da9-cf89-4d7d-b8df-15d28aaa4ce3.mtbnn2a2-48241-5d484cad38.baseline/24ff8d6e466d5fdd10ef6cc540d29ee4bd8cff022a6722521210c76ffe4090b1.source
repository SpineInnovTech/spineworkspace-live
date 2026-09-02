export function formatCurrency(value: number, compact?: boolean): string {
  if (compact && Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (compact && Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function healthColor(score: number): string {
  if (score >= 80) return "var(--iw-success, #22c55e)";
  if (score >= 50) return "var(--iw-warning, #eab308)";
  return "var(--iw-danger, #ef4444)";
}

export function trendColor(value: number): string {
  if (value > 0) return "var(--iw-success, #22c55e)";
  if (value < 0) return "var(--iw-danger, #ef4444)";
  return "var(--iw-muted, #8a8580)";
}

export const dealStageConfig: Record<string, { label: string; color: string }> = {
  prospect: { label: "Prospect", color: "#3d7a50" },
  qualify: { label: "Qualify", color: "#b8943f" },
  proposal: { label: "Proposal", color: "#B8943F" },
  negotiate: { label: "Negotiate", color: "#d4ac5a" },
  "closed-won": { label: "Closed Won", color: "#22c55e" },
  "closed-lost": { label: "Closed Lost", color: "#ef4444" },
};

export const activityTypeConfig: Record<string, { label: string; icon: string }> = {
  call: { label: "Call", icon: "phone" },
  email: { label: "Email", icon: "mail" },
  meeting: { label: "Meeting", icon: "calendar" },
  note: { label: "Note", icon: "file-text" },
  task: { label: "Task", icon: "check-square" },
  demo: { label: "Demo", icon: "monitor" },
};

export function calculateWeightedPipeline(
  deals: Array<{ amount: number; probability: number; stage?: string }>
): number {
  return deals
    .filter((d) => d.stage !== "closed-won" && d.stage !== "closed-lost")
    .reduce((sum, d) => sum + d.amount * ((d.probability ?? 50) / 100), 0);
}

export function calculateWinRate(deals: Array<{ stage: string }>): number {
  const closed = deals.filter((d) => d.stage === "closed-won" || d.stage === "closed-lost");
  if (closed.length === 0) return 0;
  const won = closed.filter((d) => d.stage === "closed-won").length;
  return Math.round((won / closed.length) * 100);
}

export function calculateAvgDealSize(deals: Array<{ amount: number; stage: string }>): number {
  const won = deals.filter((d) => d.stage === "closed-won");
  if (won.length === 0) return 0;
  return Math.round(won.reduce((sum, d) => sum + d.amount, 0) / won.length);
}
