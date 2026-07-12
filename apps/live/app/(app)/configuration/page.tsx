"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, ChevronRight, Cloud, Database, KeyRound, Layers, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, PageShell } from "@/components/patterns/page-header";
import { ConfigOptionCard } from "@/components/patterns/config-option-card";
import { StatusBadge } from "@/components/patterns/status-badge";
import { seedProviderOptions, seedConfigurationSelection } from "@/lib/data/seed/configuration";
import { configurationRepository } from "@/lib/data/repositories/configuration-repository";
import type { CompiledConfiguration, ConfigurationSelection, InfrastructureProviderKind } from "@/lib/data/types";

const sections: { kind: InfrastructureProviderKind; title: string; description: string; icon: typeof Cloud }[] = [
  { kind: "hosting", title: "Hosting", description: "Where your workspace runtime is deployed", icon: Cloud },
  { kind: "identity", title: "Identity", description: "Who is allowed to sign in and act", icon: KeyRound },
  { kind: "storage", title: "Storage", description: "Where raw and staged records are held", icon: Database },
  { kind: "vector_index", title: "Vector Index", description: "How the Adaptive Spine indexes memory for retrieval", icon: Layers },
];

const selectionKeyByKind: Record<InfrastructureProviderKind, keyof ConfigurationSelection> = {
  hosting: "hostingProviderId",
  identity: "identityProviderId",
  storage: "storageProviderId",
  vector_index: "vectorIndexProviderId",
};

export default function ConfigurationPage() {
  const [selection, setSelection] = useState<ConfigurationSelection>(seedConfigurationSelection);
  const [compiling, setCompiling] = useState(false);
  const [compiled, setCompiled] = useState<CompiledConfiguration | null>(null);

  async function handleCompile() {
    setCompiling(true);
    setCompiled(null);
    const result = await configurationRepository.compile(selection);
    await new Promise((r) => setTimeout(r, 700));
    setCompiled(result);
    setCompiling(false);
  }

  return (
    <PageShell>
      <PageHeader
        eyebrow="Set up"
        title="Configuration Manager"
        description="The frontend control surface for infrastructure and workspace configuration. Selections here compile into a versioned configuration the Activation Bridge consumes — provisioning itself happens behind platform contracts."
      />

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-2.5 text-sm">
        <span className="font-medium text-foreground">Acme Inc. Workspace</span>
        <ChevronRight className="size-3.5 text-muted-foreground" />
        <StatusBadge label="Production" tone="brand" withDot={false} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {sections.map((section) => {
            const options = seedProviderOptions.filter((o) => o.kind === section.kind);
            const key = selectionKeyByKind[section.kind];
            return (
              <Card key={section.kind} className="p-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <section.icon className="size-4.5" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">{section.title}</h2>
                    <p className="text-xs text-muted-foreground">{section.description}</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {options.map((option) => (
                    <ConfigOptionCard
                      key={option.id}
                      title={option.name}
                      description={option.description}
                      recommended={option.recommended}
                      selected={selection[key] === option.id}
                      onClick={() => setSelection({ ...selection, [key]: option.id })}
                    />
                  ))}
                </div>
              </Card>
            );
          })}

          <Card className="p-5">
            <h2 className="font-semibold text-foreground">Data residency & retention</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Data residency</Label>
                <Select value={selection.dataResidency} onValueChange={(v) => setSelection({ ...selection, dataResidency: v as ConfigurationSelection["dataResidency"] })}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="us">United States</SelectItem>
                    <SelectItem value="eu">European Union</SelectItem>
                    <SelectItem value="in">India</SelectItem>
                    <SelectItem value="auto">Automatic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Retention (days)</Label>
                <Input
                  type="number"
                  min={30}
                  value={selection.retentionDays}
                  onChange={(e) => setSelection({ ...selection, retentionDays: Number(e.target.value) })}
                />
              </div>
            </div>
          </Card>
        </div>

        {/* Compile panel */}
        <div className="lg:sticky lg:top-6 lg:self-start">
          <Card className="p-5">
            <h2 className="font-semibold text-foreground">Compiled configuration</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Compiling produces a versioned artifact the Activation Bridge reads. It does not provision infrastructure directly.
            </p>

            <Button className="mt-4 w-full gap-2" onClick={handleCompile} disabled={compiling}>
              {compiling ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
              {compiling ? "Compiling…" : "Compile Configuration"}
            </Button>

            {compiled && (
              <div className="mt-4 space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-500/10">
                <div className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-4" />
                  Configuration compiled
                </div>
                <dl className="space-y-1 text-xs text-emerald-700/80 dark:text-emerald-400/80">
                  <div className="flex justify-between"><dt>Version</dt><dd className="font-mono">{compiled.version}</dd></div>
                  <div className="flex justify-between"><dt>Checksum</dt><dd className="font-mono">{compiled.checksum}</dd></div>
                </dl>
                <Link href="/activation">
                  <Button size="sm" variant="outline" className="w-full gap-1.5 border-emerald-300 bg-white text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:bg-transparent dark:text-emerald-400">
                    Continue to Activation Bridge <ArrowRight className="size-3.5" />
                  </Button>
                </Link>
              </div>
            )}

            <div className="mt-5 space-y-2 border-t border-border pt-4">
              <p className="text-xs font-medium text-muted-foreground">Current selection</p>
              {sections.map((section) => {
                const key = selectionKeyByKind[section.kind];
                const option = seedProviderOptions.find((o) => o.id === selection[key]);
                return (
                  <div key={section.kind} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{section.title}</span>
                    <StatusBadge label={option?.name ?? "Not set"} tone={option ? "brand" : "neutral"} withDot={false} />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </PageShell>
  );
}
