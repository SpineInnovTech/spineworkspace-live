import { redirect } from "next/navigation";

/** Installed extensions are the connector catalog. MCP Pool is a separate screen. */
export default function ExtensionsPage() {
  redirect("/integrate/marketplace");
}
