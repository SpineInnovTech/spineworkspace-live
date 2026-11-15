import { ProposalDiff } from "@spineworkspace/design-system/primitives";

export type WorkspaceConfigChange = {
  path: string;
  before?: string;
  after?: string;
};

function record(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function stableJson(value: unknown): string | undefined {
  return JSON.stringify(value, (_key, entry: unknown) => {
    const object = record(entry);
    if (!object) return entry;
    return Object.fromEntries(Object.keys(object).sort().map((key) => [key, object[key]]));
  });
}

/** Compare already authorized workspace versions. Arrays retain their order. */
export function compareWorkspaceDocuments(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  parent = "",
): WorkspaceConfigChange[] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].sort().flatMap((key) => {
    const path = /^[a-zA-Z_][\w-]*$/.test(key)
      ? (parent ? `${parent}.${key}` : key)
      : `${parent}[${JSON.stringify(key)}]`;
    const current = Object.hasOwn(before, key) ? before[key] : undefined;
    const proposed = Object.hasOwn(after, key) ? after[key] : undefined;
    const currentObject = record(current);
    const proposedObject = record(proposed);
    if (currentObject && proposedObject) {
      return compareWorkspaceDocuments(currentObject, proposedObject, path);
    }
    const beforeValue = stableJson(current);
    const afterValue = stableJson(proposed);
    return beforeValue === afterValue ? [] : [{ path, before: beforeValue, after: afterValue }];
  });
}

export function WorkspaceConfigDiff({
  changes,
  title,
}: {
  changes: WorkspaceConfigChange[];
  title: string;
}) {
  return (
    <ProposalDiff
      className="min-w-0 [&_table]:table-fixed [&_td]:whitespace-pre-wrap [&_td]:break-all [&_td]:align-top"
      fields={changes}
      title={title}
    />
  );
}
