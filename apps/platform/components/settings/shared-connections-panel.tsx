import Link from "next/link";
export function SharedConnectionsPanel() {
  return <section className="rounded-lg border p-4 space-y-3"><h2 className="font-semibold">Connected tools</h2><p className="text-sm text-muted-foreground">Review your own accounts, current permissions and independently verified connection state in Integration Manager.</p><Link className="text-sm underline" href="/integrate">Manage connections</Link></section>;
}
