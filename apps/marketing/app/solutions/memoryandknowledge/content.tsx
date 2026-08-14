"use client";

import { RoleSolutionLayout } from "../_shared/RoleSolutionLayout";

export function MemoryAndKnowledgeContent() {
  return (
    <RoleSolutionLayout
      role="Memory & Knowledge"
      headline="Keep what matters. Know why it can be trusted."
      subheadline="Bring evidence, decisions, operating knowledge, and bounded continuity into the work—without turning search or memory into business truth."
      focus={[
        {
          title: "Knowledge keeps its provenance",
          desc: "Every reference stays linked to its source, scope, freshness, and the entities it explains.",
        },
        {
          title: "Memory remains bounded",
          desc: "Working context helps people and the Twin resume work, but never silently overwrites canonical state.",
        },
        {
          title: "Contradictions stay visible",
          desc: "Conflicting evidence is surfaced for review instead of being blended into a confident answer.",
        },
        {
          title: "Promotion is governed",
          desc: "Candidates become durable organizational references only through the required authority and Pipeline path.",
        },
      ]}
      governanceNote="Memory informs truth; memory is not truth. The Twin may propose a candidate, while governed promotion decides what becomes durable organizational context."
      connects={["Google Drive", "Notion", "Confluence", "Slack", "Gmail", "Box"]}
      metrics={["Source Coverage", "Freshness", "Unresolved Contradictions", "Promotion Status"]}
    />
  );
}
