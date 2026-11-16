import { MCP_GATEWAY_URL } from "@/lib/runtime-url-bindings";

/**
 * The host owns its connections. Spine joins as one MCP server in the host, then records the
 * connections the host reports. Nothing here creates or stores a provider credential.
 */
export function ConnectAHost() {
  const endpoint = `${MCP_GATEWAY_URL.replace(/\/$/, "")}/mcp`;
  return (
    <section id="connect-a-host" aria-labelledby="connect-a-host-title" className="rounded-lg border border-border bg-card p-5">
      <h2 id="connect-a-host-title" className="text-sm font-semibold">Connect a host to Spine</h2>
      <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
        Your AI host keeps the connections it already has: Claude, ChatGPT, Cursor and the others hold their own sign-ins. Add Spine to the host once. Spine then works alongside the host&apos;s tools and governs their use, without asking you to connect them again.
      </p>
      <ol className="mt-4 grid gap-3 text-sm md:grid-cols-3">
        <li className="rounded-md border border-border bg-background p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">1 · Add Spine</p>
          <p className="mt-1">In your host&apos;s connector or MCP settings, add this server:</p>
          <code className="mt-2 block break-all rounded-sm bg-muted px-2 py-1 font-mono text-xs">{endpoint}</code>
        </li>
        <li className="rounded-md border border-border bg-background p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">2 · Sign in</p>
          <p className="mt-1">The host asks you to sign in with One Access. Your role in this workspace decides what Spine may do.</p>
        </li>
        <li className="rounded-md border border-border bg-background p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">3 · Spine records</p>
          <p className="mt-1">Hosts that report their connections appear in the tenant host inventory below. Spine checks reachability separately.</p>
        </li>
      </ol>
    </section>
  );
}
