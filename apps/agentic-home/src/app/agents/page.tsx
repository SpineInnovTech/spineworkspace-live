import { AgenticFrame } from "@/components/agentic-frame";
import { AgenticRead } from "@/components/agentic-read";

export default function AgentsPage() {
  return (
    <AgenticFrame title="Agents" contract="GET /api/v1/agents">
      <AgenticRead
        path="/api/v1/agents"
        sections={[
          { key: "agents", label: "Registry" },
          { key: "capabilities", label: "Capabilities" },
          { key: "activatedBindings", label: "Activated bindings" },
        ]}
      />
    </AgenticFrame>
  );
}
