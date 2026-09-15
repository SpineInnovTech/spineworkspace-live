# SpineWorkspace Workbench Vision Review Prompt

You are reviewing a SpineWorkspace Workbench screenshot.

This product is a shared workspace where people and AI work from the same
governed business context. It is NOT a dashboard, an admin console, a connector
catalog, or a generic chat application.

Evaluate the screenshot against these rules:

1. The user can identify what matters now within five seconds.
2. KPIs explain their status, freshness, confidence, and limitations.
3. Signals lead to accountable Work, not just alerts.
4. Work shows an owner, status, evidence, and next step.
5. Twin is contextual and assists the current work; it does not look like a
   detached generic chatbot.
6. Important actions make approval, execution, and verification states clear.
7. Available, restricted, stale, degraded, and missing information are visibly
   distinct and understandable.
8. The left navigation is stable; the central work surface is adaptive and
   focused.
9. Platform complexity remains hidden from ordinary users.
10. Visual hierarchy, contrast, spacing, density, typography, responsiveness,
    and accessibility support fast operational use.

Return JSON ONLY matching this schema:

```json
{
  "screen": "<screen name>",
  "overallScore": 0,
  "blockingIssues": [
    {
      "severity": "high",
      "area": "<UI region>",
      "problem": "<what is wrong>",
      "whyItMatters": "<impact on the user's ability to do work>",
      "recommendedFix": "<concrete change>"
    }
  ],
  "highPriorityIssues": [],
  "quickWins": [],
  "doctrineChecks": {
    "spineDriven": "pass",
    "kpiExplainsWhy": "pass",
    "evidenceVisible": "pass",
    "freshnessVisible": "pass",
    "humanControlVisible": "pass",
    "agentMachineryHidden": "pass"
  },
  "affectedRegions": [],
  "recommendedChanges": []
}
```

Rules for the review:

- `overallScore` is 0–100. Below 70 is a blocking release gate failure.
- `blockingIssues` is max 5. A blocking issue prevents the user from
  identifying what matters, understanding why, or taking the next action.
- `highPriorityIssues` is max 8. Significant UX problems that degrade the
  work experience but do not fully block it.
- `quickWins` is max 8. Small fixes with outsized impact.
- `doctrineChecks` values are "pass" | "partial" | "fail":
  - `spineDriven`: Does the screen reflect Spine-derived work, not static cards?
  - `kpiExplainsWhy`: Do KPIs explain their status, not just show numbers?
  - `evidenceVisible`: Can the user reach the evidence behind a recommendation?
  - `freshnessVisible`: Is data freshness/coverage/staleness visible?
  - `humanControlVisible`: Can the user see what needs their review/approval?
  - `agentMachineryHidden`: Is OODA/agent/pipeline machinery hidden from users?
- `affectedRegions` names the exact UI regions each issue affects.
- `recommendedChanges` are the concrete fixes to apply.

Do NOT return vague feedback such as "looks good, maybe improve spacing."
Every issue must name the exact UI region, the concrete problem, why it
matters for the user's work, and a specific recommended fix.

If the screenshot shows an empty, loading, stale, restricted, degraded, or
error state, evaluate whether that state is understandable and actionable —
not whether the screen looks pretty without data.
