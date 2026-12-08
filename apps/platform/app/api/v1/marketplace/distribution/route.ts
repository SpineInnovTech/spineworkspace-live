import {
  CONSOLE_CODES,
  codeFailure,
  platformFailure,
  platformReply,
  requirePlatformScope,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

/** The public distribution catalog compiled by the spine-marketplace companion repository. */
const DISTRIBUTION_INDEX_URL =
  "https://raw.githubusercontent.com/NirmalPrinceJ/spine-marketplace/main/distribution/index.json";

export interface DistributionPackage {
  id: string;
  name: string;
  hostId: string;
  surface: string;
  setup: string;
  manifest: string;
  artifacts: string[];
}

export interface DistributionCatalog {
  endpoint: string;
  transport: string;
  authorization: string;
  packages: DistributionPackage[];
}

const TEXT = (value: unknown, max = 240): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= max;

function parseDistribution(value: unknown): DistributionCatalog | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (!TEXT(record.endpoint, 500) || !TEXT(record.transport, 80) || !TEXT(record.authorization, 80)) return null;
  if (!Array.isArray(record.packages) || record.packages.length > 100) return null;
  const packages: DistributionPackage[] = [];
  for (const raw of record.packages) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const entry = raw as Record<string, unknown>;
    if (
      !TEXT(entry.id, 120) ||
      !TEXT(entry.name, 240) ||
      !TEXT(entry.surface, 120) ||
      !TEXT(entry.setup, 80) ||
      !TEXT(entry.manifest, 400)
    )
      return null;
    const artifacts = Array.isArray(entry.artifacts)
      ? entry.artifacts.filter((artifact): artifact is string => TEXT(artifact, 400))
      : [];
    packages.push({
      id: entry.id,
      name: entry.name,
      hostId: typeof entry.hostId === "string" ? entry.hostId : "",
      surface: entry.surface,
      setup: entry.setup,
      manifest: entry.manifest,
      artifacts,
    });
  }
  return {
    endpoint: record.endpoint,
    transport: record.transport,
    authorization: record.authorization,
    packages,
  };
}

/**
 * AI host distribution packages from the public spine-marketplace catalog.
 *
 * Listing a package does not establish host verification; the catalog states its own status, and an
 * unreadable catalog is a refusal, never an empty success.
 */
export async function GET(request: Request) {
  if (new URL(request.url).search) return codeFailure(request, 400, "invalid_distribution_request");
  const scopeResult = await requirePlatformScope(request, {
    signIn: "Sign in to read the distribution catalog.",
    forbidden: "A verified workspace session is required to read the distribution catalog.",
    codes: CONSOLE_CODES,
  });
  if (!scopeResult.ok) return platformFailure(request, scopeResult.failure);
  try {
    const response = await fetch(DISTRIBUTION_INDEX_URL, {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return codeFailure(request, 503, "distribution_catalog_unavailable");
    const data = parseDistribution(await response.json().catch(() => null));
    if (!data) return codeFailure(request, 503, "distribution_catalog_invalid");
    return platformReply(request, { scope: "distribution", data });
  } catch {
    return codeFailure(request, 503, "distribution_catalog_unavailable");
  }
}
