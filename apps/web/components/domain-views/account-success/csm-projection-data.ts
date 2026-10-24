import { domainViewPath } from "@spineworkspace/workbench-config";

type Data = Record<string, unknown> | null;
type Search = { get(name: string): string | null; getAll(name: string): string[] };

/** Adapt existing domain layouts to the authorized provider; never fill missing business facts. */
export function customerSuccessRows<T>(
  data: Data,
  keys: readonly string[],
  idKey: string,
  titleKey: string
): T[] {
  const values = keys
    .map((key) => data?.[key])
    .find((value) => Array.isArray(value) && value.length > 0);
  if (!Array.isArray(values)) return [];
  return values.flatMap((value) => {
    if (!value || typeof value !== "object") return [];
    const row = value as Record<string, unknown>;
    const metadata =
      row.metadata && typeof row.metadata === "object"
        ? (row.metadata as Record<string, unknown>)
        : {};
    const merged = { ...metadata, ...row };
    return [
      {
        ...merged,
        [idKey]: merged[idKey] ?? merged.id,
        [titleKey]: merged[titleKey] ?? merged.name ?? merged.title,
      } as T,
    ];
  });
}

/** Only explicit named source measurements may populate the restored business KPI cards. */
export function suppliedNumber(data: Data, keys: readonly string[]): number | null {
  for (const container of [data?.metricValues, data?.summary]) {
    if (!container || typeof container !== "object") continue;
    for (const key of keys) {
      const value = (container as Record<string, unknown>)[key];
      if (typeof value === "number" && Number.isFinite(value)) return value;
    }
  }
  return null;
}

/** Existing canonical route builder with the current authorized work context preserved. */
export function customerSuccessViewHref(view: string, search: Search): string {
  const target =
    (
      {
        touchpoints: "engagement-log",
        meetings: "cs-meetings",
        tasks: "task-manager",
        accounts: "cs-accounts",
        analytics: "insights",
      } as Record<string, string>
    )[view] ?? view;
  const lens = search.get("projection");
  const path = domainViewPath(
    "customer-success",
    target,
    lens === "technical-account-success" ? lens : undefined
  );
  const query = new URLSearchParams(path.split("?")[1]);
  for (const key of ["scope", "team", "entity", "entityId", "workId", "mode"]) {
    for (const value of search.getAll(key)) query.append(key, value);
  }
  return path.split("?")[0] + (query.size ? `?${query}` : "");
}
