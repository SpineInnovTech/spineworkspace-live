import { AgenticFrame } from "@/components/agentic-frame";
import { AgenticRead } from "@/components/agentic-read";

export default function TriagePage() {
  return (
    <AgenticFrame title="Triage" contract="GET /api/v1/triage">
      <AgenticRead
        path="/api/v1/triage"
        sections={[
          { key: "pendingProposals", label: "Pending proposals" },
          { key: "recentRuns", label: "Recent runs" },
        ]}
      />
    </AgenticFrame>
  );
}
