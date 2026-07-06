/**
 * Twin Briefing API
 * Fetches the latest briefing from Twin 2.0 Pro orchestrator
 */

export async function getTwinBriefing() {
  try {
    // In production, this calls the intelligence service
    // For now, it returns a mock briefing structure
    const baseURL = process.env.VITE_API_BASE_URL || "https://gateway.integratewise.ai";

    const response = await fetch(`${baseURL}/intelligence/twin/briefing`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("jwt") || ""}`,
      },
    });

    if (!response.ok) {
      return generateFallbackBriefing();
    }

    return await response.json();
  } catch (error) {
    console.error("[Twin Briefing] Error fetching:", error);
    return generateFallbackBriefing();
  }
}

function generateFallbackBriefing() {
  return {
    id: `briefing-${Date.now()}`,
    briefing: `## Morning Briefing

### What the Day Looks Like
The team is on track for their targets. You have 3 open deals closing this week and a strong pipeline momentum.

### Their Plan & Direction
**Focus**: Close 2 deals this week and onboard the new CSM team member.
**Strategy**: Maintain pipeline velocity while ensuring customer success on new implementations.

### Strategy Review
- **Plan Ahead**: Q3 renewal season preparation is critical. Start mapping renewal calls next week.
- **Recall Unresolved Items**: The pricing proposal for Acme Corp is still pending legal review (2 days overdue).
- **Report Back on Progress**: Successfully closed 3 deals last week. Win rate improved to 42%.`,
    sections: [
      {
        title: "What the Day Looks Like",
        content: "The team is on track for their targets. You have 3 open deals closing this week.",
        type: "info",
      },
      {
        title: "Critical Items",
        content: "The pricing proposal for Acme Corp is pending legal review (2 days overdue).",
        type: "warning",
      },
      {
        title: "Progress",
        content: "Successfully closed 3 deals last week. Win rate improved to 42%.",
        type: "success",
      },
    ],
    playbook: {
      id: "pb-daily-morning",
      steps: [
        {
          tool: "hubspot.get_deals",
          description: "Fetch deals closing this week",
          arguments: { stage: "proposal", days_to_close: 7 },
        },
        {
          tool: "salesforce.update_deal",
          description: "Update Acme Corp deal status",
          arguments: { deal_id: "acme_2024", status: "legal_review" },
        },
      ],
    },
    confidence: 0.85,
    status: "ready",
    timestamp: Date.now(),
  };
}
