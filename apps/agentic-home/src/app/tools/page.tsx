import { AgenticFrame } from "@/components/agentic-frame";
import { AgenticRead } from "@/components/agentic-read";

export default function ToolsPage() {
  return (
    <AgenticFrame title="Prompts & Tools" contract="GET /api/v1/agents">
      <AgenticRead path="/api/v1/agents" sections={[{ key: "capabilities", label: "Capabilities" }]} />
    </AgenticFrame>
  );
}
