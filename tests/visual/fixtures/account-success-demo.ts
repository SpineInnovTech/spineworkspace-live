/** Illustrative records for a local component capture; never production data. */
export const accountSuccessDemo = {
  accounts: [
    { accountId: "demo-northstar", accountName: "Northstar Labs", healthScore: 88, healthScoreChange: 4, arr: 180000, daysToRenewal: 24, contractType: "Annual", industryVertical: "Technology", csmName: "Alex Morgan" },
    { accountId: "demo-harbor", accountName: "Harbor Analytics", healthScore: 72, healthScoreChange: -3, arr: 144000, daysToRenewal: 48, contractType: "Annual", industryVertical: "Technology", csmName: "Sam Rivera" },
    { accountId: "demo-summit", accountName: "Summit Cloud", healthScore: 94, healthScoreChange: 2, arr: 96000, daysToRenewal: 125, contractType: "Annual", industryVertical: "Technology", csmName: "Alex Morgan" },
    { accountId: "demo-cedar", accountName: "Cedar Works", healthScore: 58, healthScoreChange: -5, arr: 72000, daysToRenewal: 82, contractType: "Annual", industryVertical: "Services", csmName: "Sam Rivera" },
  ],
  summary: { averageHealth: 78, totalARR: 492000 },
  tasks: [{ taskId: "demo-task", taskTitle: "Prepare renewal review", dueDate: "2026-11-02", status: "Open", priority: "High", accountId: "demo-northstar" }],
  engagement_logs: [{ engagementId: "demo-meeting", engagementType: "Account review", engagementDate: "2026-11-01", accountId: "demo-northstar" }],
  risks: [{ riskId: "demo-risk", riskTitle: "Confirm adoption recovery plan", riskLevel: "High", accountId: "demo-cedar", status: "Open" }],
  healthTrend: [{ month: "Jun", score: 69 }, { month: "Jul", score: 72 }, { month: "Aug", score: 71 }, { month: "Sep", score: 75 }, { month: "Oct", score: 78 }],
};
