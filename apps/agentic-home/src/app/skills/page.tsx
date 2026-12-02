import { AgenticFrame } from "@/components/agentic-frame";
import { AgenticRead } from "@/components/agentic-read";

export default function SkillsPage() {
  return (
    <AgenticFrame title="Skills" contract="GET /api/v1/agents">
      <AgenticRead
        path="/api/v1/agents"
        sections={[{ key: "activatedBindings", label: "Activated bindings" }]}
      />
    </AgenticFrame>
  );
}
