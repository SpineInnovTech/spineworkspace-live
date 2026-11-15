import type { CustomerZeroSnapshot } from "./types";

export const customerZeroSeed: CustomerZeroSnapshot = {
  updatedAt: "2026-07-28T09:30:00+05:30",
  summary: {
    priorities: 5,
    approvals: 1,
    activeDomains: 5,
    continuitySignals: 12,
  },
  priorityWork: [
    {
      id: "work-website-narrative",
      title: "Website narrative refresh",
      domain: "Marketing",
      source: "Google Docs / Slides",
      evidence: "Canonical language is approved for layout review.",
      state: "ready",
      updated: "18 min ago",
      requiresApproval: true,
    },
    {
      id: "work-sales-deck",
      title: "Design-partner sales deck",
      domain: "Sales",
      source: "Google Slides",
      evidence: "Ten-slide storyline prepared from the new operating model.",
      state: "review",
      updated: "34 min ago",
      requiresApproval: true,
    },
    {
      id: "work-spine-migration",
      title: "Spine schema migration",
      domain: "Technology",
      source: "Google Sheets / schema",
      evidence: "Four contracts mapped; one field needs an owner decision.",
      state: "blocked",
      updated: "1 hr ago",
      requiresApproval: true,
    },
    {
      id: "work-onboarding-exception",
      title: "Customer onboarding exception",
      domain: "Customer Success",
      source: "Email / thread",
      evidence: "Conflicting launch dates detected across the handoff trail.",
      state: "in-progress",
      updated: "2 hrs ago",
      requiresApproval: true,
    },
    {
      id: "work-partner-compliance",
      title: "Partner filing and compliance",
      domain: "Administration",
      source: "Drive / folder",
      evidence: "Version 1.3 is prepared with three supporting records.",
      state: "ready",
      updated: "Today",
      requiresApproval: true,
    },
  ],
  approvals: [
    {
      id: "approval-compliance-v13",
      action: "Update partner compliance record",
      target: "Partner Onboarding DB (Drive)",
      version: "v1.3",
      status: "pending",
      evidence: [
        "Partner master record: legal name and registration reference match.",
        "Onboarding checklist: required filing is marked complete.",
        "Meeting note: founder confirmed the effective date for this version.",
      ],
      preparedBy: "Twin",
      preparedAt: "28 Jul 2026, 9:14 AM IST",
    },
  ],
  sources: [
    { id: "sheets", name: "Sheets", state: "seeded", lastSync: "Demo evidence" },
    { id: "slides", name: "Slides", state: "seeded", lastSync: "Demo evidence" },
    { id: "slack", name: "Slack", state: "seeded", lastSync: "Demo evidence" },
    { id: "email", name: "Email", state: "seeded", lastSync: "Demo evidence" },
    { id: "calendar", name: "Calendar", state: "seeded", lastSync: "Demo evidence" },
    { id: "drive", name: "Drive", state: "seeded", lastSync: "Demo evidence" },
  ],
  content: [
    {
      id: "canonical-message-house",
      title: "Canonical message house",
      type: "Messaging system",
      domain: "Founder",
      audience: "Founders, operators, buyers, and partners",
      objective: "Keep every page, pitch, and conversation anchored to one operating model.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Founder-approved hierarchy: Workbench, Spine Network, Continuity.",
        "Governance rule: AI prepares; humans approve.",
      ],
      sections: [
        {
          heading: "Category",
          body: "SpineWorkspace is a self-organizing work environment that turns fragmented activity into structured, governed operational context before it reaches the user.",
        },
        {
          heading: "Core promise",
          body: "One surface for decisions. One spine for memory. One approval gate for governed execution across people, tools, agents, and time.",
        },
        {
          heading: "Operating model",
          body: "Triage organizes the work, the Workbench presents the work, the Twin understands the work, and the Co-worker helps complete the work with evidence and approval.",
        },
        {
          heading: "Product truth",
          body: "The Workbench is the surface, the Spine Network is the engine, and Continuity is the outcome. None of these should be positioned as a disconnected product.",
        },
      ],
      nextAction: {
        action: "Publish as the controlled messaging source",
        target: "SpineWorkspace Brand Workspace",
        requiresApproval: true,
      },
    },
    {
      id: "website-homepage",
      title: "Website homepage",
      type: "Website copy",
      domain: "Marketing",
      audience: "Operational leaders evaluating SpineWorkspace",
      objective: "Make the category and operating model understandable in one pass.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Uses the canonical operating-model hierarchy.",
        "Connects intelligence to governance and continuity.",
      ],
      sections: [
        {
          heading: "Hero",
          body: "One surface for decisions. One spine for memory. One approval gate for governed execution. SpineWorkspace turns scattered work into operational context your team can trust and act on.",
        },
        {
          heading: "Problem",
          body: "Critical work is distributed across messages, meetings, documents, workflows, and systems. People become the memory layer, reconstructing context before every important decision.",
        },
        {
          heading: "How it works",
          body: "Triage classifies and connects incoming activity. The Spine Network preserves shared business context. The Workbench shows what changed, what matters, and what needs a human decision.",
        },
        {
          heading: "Governance",
          body: "The Twin prepares the next action with traceable evidence. You review the target and version, then approve or decline. Nothing important writes back silently.",
        },
      ],
      nextAction: {
        action: "Send homepage copy to design review",
        target: "Website Project",
        requiresApproval: true,
      },
    },
    {
      id: "founder-narrative",
      title: "Founder narrative",
      type: "Founder story",
      domain: "Founder",
      audience: "Customers, investors, partners, and future team members",
      objective:
        "Connect the founder experience to the product thesis without making unsupported claims.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Grounded in the manual-memory problem described by the founder.",
        "Explains why continuity, not integration alone, is the outcome.",
      ],
      sections: [
        {
          heading: "The pattern",
          body: "The hardest part of running cross-functional work was rarely a missing tool. It was carrying the memory between tools: what changed, why it mattered, and what another person needed next.",
        },
        {
          heading: "The cost",
          body: "That invisible reconciliation work lived in one operator’s head. Every handoff created another opportunity for context to drift, decisions to repeat, and commitments to disappear.",
        },
        {
          heading: "The thesis",
          body: "SpineWorkspace turns that manual memory into a governed operating system. The Spine preserves truth, Triage organizes new activity, and the Workbench brings decisions to the right person.",
        },
        {
          heading: "The boundary",
          body: "AI should make work more understandable before it makes work more automatic. The Twin can prepare and coordinate, but human approval remains the control point for meaningful action.",
        },
      ],
      nextAction: {
        action: "Approve for founder profile and About page",
        target: "Founder Narrative Doc",
        requiresApproval: true,
      },
    },
    {
      id: "sales-one-pager",
      title: "Customer Zero sales one-pager",
      type: "Sales collateral",
      domain: "Sales",
      audience: "Design partners and operational executives",
      objective: "Explain the platform, the first workflow, and a safe next step on one page.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Maps platform components to observable buyer outcomes.",
        "Avoids fabricated customer metrics and deployment claims.",
      ],
      sections: [
        {
          heading: "What SpineWorkspace is",
          body: "A self-organizing work environment for teams whose decisions span multiple systems. It creates one governed surface for priorities, evidence, approvals, and next actions.",
        },
        {
          heading: "What changes",
          body: "Instead of reconstructing the story across tabs, operators see a continuity-backed view of what changed, what is at risk, and which action is ready for review.",
        },
        {
          heading: "How it works",
          body: "Triage structures incoming activity, the Spine Network preserves connected business context, and the Twin prepares evidence-backed actions inside the Workbench.",
        },
        {
          heading: "Design-partner start",
          body: "Choose one consequential cross-system workflow. Define its evidence and approval boundary. Run the Workbench alongside the team, then expand only after the operating model is trusted.",
        },
      ],
      nextAction: {
        action: "Approve one-pager for design-partner conversations",
        target: "Sales Enablement Folder",
        requiresApproval: true,
      },
    },
    {
      id: "sales-deck-outline",
      title: "Design-partner sales deck",
      type: "Presentation outline",
      domain: "Sales",
      audience: "Design-partner decision makers",
      objective: "Move from operating pain to a bounded, governed design-partner engagement.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Uses the approved Workbench-Spine-Continuity hierarchy.",
        "Ends with a concrete pilot definition instead of a broad transformation promise.",
      ],
      sections: [
        {
          heading: "Slide 1 — The operating gap",
          body: "Your systems record activity, but people still carry the story between them. The result is repeated reconstruction before every consequential decision.",
        },
        {
          heading: "Slide 2 — Where context breaks",
          body: "Messages, meetings, documents, workflows, and records each hold part of the truth. No single surface explains what changed, why it matters, and who should decide.",
        },
        {
          heading: "Slide 3 — A self-organizing work environment",
          body: "SpineWorkspace continuously classifies, connects, prioritizes, and routes incoming activity so operational context is organized before a user sees it.",
        },
        {
          heading: "Slide 4 — Triage organizes the work",
          body: "Triage converts raw activity into structured signals, associates them with the right entities, and separates decisions from noise before the Twin reasons over them.",
        },
        {
          heading: "Slide 5 — The Spine preserves truth",
          body: "The Spine Network connects source evidence and carries organizational continuity across people, systems, and time without making each surface its own database.",
        },
        {
          heading: "Slide 6 — The Workbench presents the work",
          body: "Operators see priorities, changes, evidence, ownership, and approval-ready actions in a role-routed surface that can run directly inside ChatGPT.",
        },
        {
          heading: "Slide 7 — The Twin understands the work",
          body: "The Twin acts as a contextual AI Co-worker grounded in Spine evidence. It prepares actions, explains its reasoning, and stays scoped to the active situation.",
        },
        {
          heading: "Slide 8 — Governance stays visible",
          body: "AI proposes and humans decide. Every meaningful action names its destination, evidence, and version before approval; execution remains traceable and auditable.",
        },
        {
          heading: "Slide 9 — Start with one continuity thread",
          body: "Select one cross-system workflow with a real operational consequence, define the evidence contract, and make the approval boundary explicit.",
        },
        {
          heading: "Slide 10 — Design the first Workbench together",
          body: "Agree on the workflow, owners, source evidence, success criteria, and review cadence. Prove continuity in a bounded environment before expanding.",
        },
      ],
      nextAction: {
        action: "Generate the designed presentation",
        target: "Google Slides / Design Partner Deck",
        requiresApproval: true,
      },
    },
    {
      id: "design-partner-email-sequence",
      title: "Design-partner email sequence",
      type: "Outbound sequence",
      domain: "Sales",
      audience: "Operational founders and functional leaders",
      objective: "Open a relevant conversation without generic automation language.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Sequence is grounded in the continuity problem.",
        "Each message makes one low-friction request.",
      ],
      sections: [
        {
          heading: "Email 1 — The hidden operating layer",
          body: "Subject: Who carries the story between your systems? Most teams have tools for every function, but one person still reconstructs what changed before an important decision. We are building SpineWorkspace to turn that manual memory into an evidence-backed Workbench. Would a 20-minute comparison with your current workflow be useful?",
        },
        {
          heading: "Email 2 — One bounded workflow",
          body: "Subject: A safer place to start than broad automation. We begin with one cross-system decision, connect its source evidence, and make the human approval boundary explicit. The goal is continuity you can inspect, not automation you have to trust blindly. Is there one workflow where context regularly breaks?",
        },
        {
          heading: "Email 3 — Customer Zero view",
          body: "Subject: The control board we use ourselves. Our Customer Zero Workbench shows priorities, source evidence, content, and approval-ready actions inside ChatGPT. It is the operating surface we are using to shape SpineWorkspace itself. I can show the complete decision trail in a short working session.",
        },
      ],
      nextAction: {
        action: "Queue sequence for founder review",
        target: "Design Partner Outreach List",
        requiresApproval: true,
      },
    },
    {
      id: "linkedin-launch-series",
      title: "LinkedIn launch series",
      type: "Social series",
      domain: "Marketing",
      audience: "Operators, founders, and AI product leaders",
      objective:
        "Teach the category through five distinct ideas rather than repeat a launch announcement.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Every post maps to one part of the operating model.",
        "No unsupported market or performance claims are included.",
      ],
      sections: [
        {
          heading: "Post 1 — Your team already has an operating system",
          body: "It is the person who remembers which message changed the plan, which meeting created the commitment, and which record still needs to be updated. The next generation of work software should preserve that continuity without hiding the decision from the human who owns it.",
        },
        {
          heading: "Post 2 — AI needs triage before intelligence",
          body: "A Co-worker cannot reason well over an undifferentiated stream of notifications. Triage is the missing layer: classify the activity, connect it to the right entity, identify what matters, and only then ask AI to help.",
        },
        {
          heading: "Post 3 — One surface, not another destination",
          body: "The Workbench should meet the operator where decisions already happen. That is why our Customer Zero Workbench runs inside ChatGPT: priorities, evidence, content, and approvals remain one click from the conversation.",
        },
        {
          heading: "Post 4 — Governed execution is a product feature",
          body: "The useful question is not only whether AI can perform an action. It is whether the action has a named target, supporting evidence, a controlled version, and an accountable human approval.",
        },
        {
          heading: "Post 5 — Continuity is the outcome",
          body: "Integration moves data. Continuity preserves the operational story across tools, people, and time. The Spine Network is the engine; the Workbench is the surface; continuity is what the organization gains.",
        },
      ],
      nextAction: {
        action: "Schedule the approved launch series",
        target: "SpineWorkspace LinkedIn Calendar",
        requiresApproval: true,
      },
    },
    {
      id: "customer-zero-demo-script",
      title: "Customer Zero demo script",
      type: "Product demo",
      domain: "Founder",
      audience: "Design partners, investors, and internal collaborators",
      objective: "Demonstrate the operating model through one inspectable approval path.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Uses seeded records clearly labeled as demo evidence.",
        "Shows the governance boundary before any proposed write.",
      ],
      sections: [
        {
          heading: "Open — The surface",
          body: "We are inside ChatGPT, but the panel is our Customer Zero Workbench. It is one operating surface for how SpineWorkspace itself is being built, marketed, sold, and governed.",
        },
        {
          heading: "Orient — Today",
          body: "The summary is cross-domain by design. Triage has organized the important changes; the queue shows why each item is here, where the evidence came from, and whether a decision is required.",
        },
        {
          heading: "Inspect — The Twin",
          body: "The Twin is not a floating chatbot. It is reading the active situation through Spine evidence, explaining the recommendation, and keeping its proposed next action scoped to this item.",
        },
        {
          heading: "Decide — The approval",
          body: "Open the compliance review. Before anything can happen, the Workbench names the target, version, preparer, and three supporting records. This is the human control point.",
        },
        {
          heading: "Create — Content Studio",
          body: "Move to Content Studio to show that the same operating context controls messaging. The message house, homepage, deck, outreach, launch series, and calendar share one canonical model.",
        },
        {
          heading: "Close — The outcome",
          body: "The product is not another dashboard or generic assistant. The Workbench is the surface, the Spine Network is the engine, and continuity is the organizational outcome.",
        },
      ],
      nextAction: {
        action: "Approve the script for recorded demos",
        target: "Customer Zero Demo Workspace",
        requiresApproval: true,
      },
    },
    {
      id: "thirty-day-content-calendar",
      title: "30-day content calendar",
      type: "Editorial calendar",
      domain: "Marketing",
      audience: "SpineWorkspace owned audiences",
      objective:
        "Sequence category education, product proof, and founder perspective over four weeks.",
      status: "ready-for-review",
      version: "v1.0",
      evidence: [
        "Cadence derives from the approved message house.",
        "Each week has one narrative job and one conversion path.",
      ],
      sections: [
        {
          heading: "Week 1 — Name the operating problem",
          body: "Day 1 founder post: the person who carries the story. Day 3 short article: why systems of record do not preserve decisions. Day 5 prompt: ask operators where context breaks between tools.",
        },
        {
          heading: "Week 2 — Teach the operating model",
          body: "Day 8 visual explainer: Workbench, Spine Network, Continuity. Day 10 Triage post: organize before reasoning. Day 12 founder note: why a unified inbox is not the whole story.",
        },
        {
          heading: "Week 3 — Show governed execution",
          body: "Day 15 demo clip: one approval and its evidence. Day 17 article: named targets and controlled versions. Day 19 checklist: five questions to ask before allowing an AI write-back.",
        },
        {
          heading: "Week 4 — Invite design partners",
          body: "Day 22 Customer Zero walkthrough. Day 24 continuity-thread worksheet. Day 26 design-partner invitation. Day 29 lessons learned recap. Day 30 direct invitation to map one consequential workflow.",
        },
      ],
      nextAction: {
        action: "Approve calendar and create scheduled tasks",
        target: "SpineWorkspace Editorial Calendar",
        requiresApproval: true,
      },
    },
  ],
  twin: {
    headline: "Three approvals can be resolved from current evidence",
    summary:
      "The strongest next move is to approve the canonical message house, review the design-partner deck, and decide the partner compliance update before expanding the queue.",
    recommendedAction: "Review the pending compliance approval",
    evidence: [
      "The compliance target and version are explicit.",
      "Three supporting records agree on the proposed update.",
      "No external write is enabled in this seeded environment.",
    ],
  },
};
