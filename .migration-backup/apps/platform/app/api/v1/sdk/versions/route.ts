import {
  CONSOLE_CODES,
  codeFailure,
  platformFailure,
  platformReply,
  requirePlatformScope,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

/** The public SDK package, published from this repository's release process. */
const NPM_SDK_URL = "https://registry.npmjs.org/@integratewise%2Fsdk";
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

export interface SdkVersion {
  version: string;
  publishedAt: string;
}

export interface SdkPublication {
  packageName: string;
  latest: string | null;
  modifiedAt: string | null;
  versions: SdkVersion[];
}

function parseRegistry(value: unknown): SdkPublication | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  if (typeof record.name !== "string" || !record.name) return null;
  const distTags =
    record["dist-tags"] && typeof record["dist-tags"] === "object" && !Array.isArray(record["dist-tags"])
      ? (record["dist-tags"] as Record<string, unknown>)
      : {};
  const latest = typeof distTags.latest === "string" && SEMVER.test(distTags.latest) ? distTags.latest : null;
  const time =
    record.time && typeof record.time === "object" && !Array.isArray(record.time)
      ? (record.time as Record<string, unknown>)
      : {};
  const modifiedAt =
    typeof time.modified === "string" && Number.isFinite(Date.parse(time.modified)) ? time.modified : null;
  const versions: SdkVersion[] = [];
  for (const [version, publishedAt] of Object.entries(time)) {
    if (!SEMVER.test(version) || typeof publishedAt !== "string" || !Number.isFinite(Date.parse(publishedAt)))
      continue;
    versions.push({ version, publishedAt });
  }
  versions.sort((left, right) => Date.parse(right.publishedAt) - Date.parse(left.publishedAt));
  if (versions.length === 0) return null;
  return {
    packageName: record.name,
    latest,
    modifiedAt,
    versions: versions.slice(0, 20),
  };
}

/**
 * Published SDK versions from the public npm registry.
 *
 * A read only: publishing stays in the release process. The registry's answer is shown as-is,
 * and an unreadable registry is a refusal, never an assumed version.
 */
export async function GET(request: Request) {
  if (new URL(request.url).search) return codeFailure(request, 400, "invalid_sdk_request");
  const scopeResult = await requirePlatformScope(request, {
    signIn: "Sign in to read SDK publication state.",
    forbidden: "A verified workspace session is required to read SDK publication state.",
    codes: CONSOLE_CODES,
  });
  if (!scopeResult.ok) return platformFailure(request, scopeResult.failure);
  try {
    const response = await fetch(NPM_SDK_URL, {
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return codeFailure(request, 503, "sdk_registry_unavailable");
    const data = parseRegistry(await response.json().catch(() => null));
    if (!data) return codeFailure(request, 503, "sdk_registry_invalid");
    return platformReply(request, { scope: "sdk", data });
  } catch {
    return codeFailure(request, 503, "sdk_registry_unavailable");
  }
}
