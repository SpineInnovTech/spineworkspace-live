import { McpHub } from "@/components/network/mcp-hub";

export const metadata = {
  title: "MCP Connection Hub — SpineWorkspace Platform",
};

export default function NetworkMcpPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <McpHub />
    </div>
  );
}
