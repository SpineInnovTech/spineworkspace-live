/** Recovered dashboard layouts display only explicitly supplied business measurements. */
export function sourceMeasurement(
  projection: Record<string, any> | null | undefined,
  ...keys: string[]
): number | null {
  for (const source of [projection?.metricValues, projection?.summary]) {
    for (const key of keys) {
      const value = source?.[key];
      if (typeof value === "number" && Number.isFinite(value)) return value;
    }
  }
  return null;
}

export function measurement(value: number | null | undefined, suffix = ""): string {
  return typeof value === "number" && Number.isFinite(value)
    ? `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)}${suffix}`
    : "—";
}

export function currencyMeasurement(value: number | null | undefined): string {
  return typeof value === "number" && Number.isFinite(value)
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(value)
    : "—";
}

export function sourceRows(
  projection: Record<string, any> | null | undefined,
  ...keys: string[]
): Record<string, any>[] {
  const rows = keys
    .map((key) => projection?.[key])
    .find((value) => Array.isArray(value) && value.length > 0);
  return Array.isArray(rows) ? rows.filter((row) => row && typeof row === "object") : [];
}
