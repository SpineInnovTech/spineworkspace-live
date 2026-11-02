import type { Metadata } from "next";
import { ConnectorMarketplace } from "@/components/onboarding/connector-marketplace";

export const metadata: Metadata = {
  title: "Connectors · SpineWorkspace",
  description: "Connect your own accounts to SpineWorkspace through managed connectors.",
};

export default function MarketplacePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-balance">Connect your sources</h1>
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          Each connection is authorized by you and belongs to you. SpineWorkspace never sees or
          stores your provider tokens.
        </p>
      </header>
      <ConnectorMarketplace returnTo="/marketplace" />
    </main>
  );
}
