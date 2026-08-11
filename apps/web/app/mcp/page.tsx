import type { Metadata } from "next";
import { MCPConnectionHub } from "@/components/mcp/mcp-connection-hub";

export const metadata: Metadata = {
  title: "Connect via MCP | IntegrateWise",
  description:
    "Connect Claude, ChatGPT, Cursor, and any MCP-compatible AI tool to your IntegrateWise Spine. One connection. All Spine verbs.",
};

export default function MCPPage() {
  return <MCPConnectionHub />;
}
