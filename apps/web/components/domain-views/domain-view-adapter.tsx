"use client";

import type { ReactNode } from "react";

import { SalesPipelineAdapter } from "@/components/domain-views/sales/pipeline-adapter";
import type {
  AuthorizedSignal,
  AuthorizedSpineEntity,
  AuthorizedWorkbenchProvenance,
} from "@/components/projections/domain-view-shell";
import type { DonorRuntimeAdapterId } from "@/lib/projection-registry/adapter-contract";
import type { DonorRuntimeBinding } from "@/lib/projection-registry/view-bindings";

export interface DomainViewAdapterProps {
  binding: DonorRuntimeBinding;
  viewLabel: string;
  entities: AuthorizedSpineEntity[];
  signals: AuthorizedSignal[];
  provenance: AuthorizedWorkbenchProvenance;
  selectedId: string | null;
  onSelect: (entityId: string) => void;
  now: Date;
}

type DonorAdapterComponent = (props: DomainViewAdapterProps) => ReactNode;

export const DONOR_ADAPTER_COMPONENTS: Record<DonorRuntimeAdapterId, DonorAdapterComponent> = {
  "sales.pipeline": ({ entities, signals, provenance, selectedId, onSelect, now }) => (
    <SalesPipelineAdapter
      entities={entities}
      signals={signals}
      provenance={provenance}
      selectedId={selectedId}
      onSelect={onSelect}
      now={now}
    />
  ),
};

export function DomainViewAdapter(props: DomainViewAdapterProps) {
  const Adapter = (DONOR_ADAPTER_COMPONENTS as Partial<Record<string, DonorAdapterComponent>>)[
    props.binding.receivingAdapter
  ];
  if (Adapter) return <Adapter {...props} />;

  return (
    <div
      role="status"
      aria-label="Donor adapter unavailable"
      className="rounded-lg border p-4 text-sm"
    >
      The authorized view has no reviewed runtime adapter.
    </div>
  );
}
