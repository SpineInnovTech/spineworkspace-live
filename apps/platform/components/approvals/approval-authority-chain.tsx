import { ChevronRight } from "lucide-react";
import { Panel } from "@spineworkspace/design-system/primitives";

const AUTHORITY_CHAIN = [
  "Verified human",
  "Twin",
  "Bounded contributor",
  "Capability",
  "Hermes",
] as const;

/**
 * Read-only govern execution chain (SpinePlatform ApprovalGate reference).
 * Labels only — binding state lives in ApprovalDecision + Gateway Govern.
 */
export function ApprovalAuthorityChain() {
  return (
    <Panel
      title="Authority chain"
      description="How an approved plan moves from human intent through governed capability execution."
    >
      <ol className="flex flex-wrap items-center gap-2 text-xs" aria-label="Authority chain">
        {AUTHORITY_CHAIN.map((step, index) => (
          <li key={step} className="flex items-center gap-2">
            <span className="rounded-md border border-border bg-card px-2.5 py-1.5 font-medium text-foreground">
              {step}
            </span>
            {index < AUTHORITY_CHAIN.length - 1 ? (
              <ChevronRight aria-hidden className="size-3 text-muted-foreground" />
            ) : null}
          </li>
        ))}
      </ol>
    </Panel>
  );
}