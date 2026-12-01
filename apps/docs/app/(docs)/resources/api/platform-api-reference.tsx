import { listPublishedOperations, getPlatformContractMeta, GATEWAY_PUBLIC_BASE } from "@/lib/platform-contract";

export function PlatformApiReference() {
  const meta = getPlatformContractMeta();
  const operations = listPublishedOperations().sort((a, b) => a.path.localeCompare(b.path));

  return (
  <section className="py-16 sm:py-24">
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
      <div>
        <p className="font-mono text-sm text-muted-foreground">{meta.contractVersion}</p>
        <h2 className="mt-2 text-3xl font-bold">Platform Gateway API</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">
          Generated from <code className="text-sm">services/gateway/src/platform-contract.json</code> at
          build time. Every path is served only through the Gateway; there is no separate{" "}
          <code className="text-sm">api.spineworkspace.com</code> runtime.
        </p>
        <div className="mt-6 rounded-lg border border-border bg-card p-4">
          <span className="font-mono text-sm font-medium">Base URL</span>
          <code className="mt-2 block rounded bg-muted p-2 text-sm">{GATEWAY_PUBLIC_BASE}</code>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {meta.operationCount} published operations ({meta.apiVersion}).
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40">
            <tr>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">Path</th>
              <th className="px-4 py-3 font-medium">Operation</th>
              <th className="px-4 py-3 font-medium">Audience</th>
            </tr>
          </thead>
          <tbody>
            {operations.map((op) => (
              <tr key={`${op.method}:${op.path}:${op.operationId}`} className="border-b border-border/60">
                <td className="px-4 py-2 font-mono text-xs">{op.method}</td>
                <td className="px-4 py-2 font-mono text-xs">{op.path}</td>
                <td className="px-4 py-2">
                  <span className="font-mono text-xs">{op.operationId}</span>
                  <p className="mt-1 text-muted-foreground">{op.summary}</p>
                </td>
                <td className="px-4 py-2 text-xs text-muted-foreground">{op.audience}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </section>
  );
}