import { AgenticFrame } from "@/components/agentic-frame";
import { MemoryPlanes } from "@/components/memory-planes";

export default function MemoryPage() {
  return (
    <AgenticFrame title="Living Knowledge" contract="GET /api/v1/memory">
      <MemoryPlanes />
    </AgenticFrame>
  );
}
