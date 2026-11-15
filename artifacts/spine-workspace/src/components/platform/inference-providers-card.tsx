import Link from "next/link";

/** Provider credentials remain with their configured owner; this frontend only hands off. */
export function InferenceProvidersCard() {
  return <section aria-labelledby="inference-providers-title" className="rounded-xl border p-6 space-y-4">
    <h2 id="inference-providers-title" className="text-lg font-semibold">Model providers</h2>
    <p className="text-sm text-muted-foreground">Review available providers and workspace model routing in the Platform Console. Availability is confirmed by the current connection and intelligence owners.</p>
    <div className="flex flex-wrap gap-4 text-sm">
      <Link className="underline" href="/auth/platform?target=resume&path=%2Fintelligence%2Fmodels">Review model providers</Link>
      <Link className="underline" href="/auth/platform?target=resume&path=%2Fintelligence%2Frouting">Manage model routing</Link>
      <Link className="underline" href="/auth/platform?target=integrations">Connect tools</Link>
    </div>
  </section>;
}
