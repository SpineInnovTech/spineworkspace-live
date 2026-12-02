import raw from "./legacy-platform-redirects.json";

function pair(value: readonly string[], label: string): readonly [string, string] {
  if (value.length !== 2 || !value[0] || !value[1]) {
    throw new Error(`${label} must be a source and a destination`);
  }
  return [value[0], value[1]];
}

/** Catalog owner for each retired `/platform/<section>` url. */
export const platformSectionRedirects: Record<string, string> = raw.sections;

/** Console pages that duplicated a canonical page, and the page that replaced each. */
export const retiredConsoleRedirects: Record<string, string> = raw.retired;

/** Next.js redirects for retired platform urls, including the section owners above. */
export function legacyPlatformRedirects(): ReadonlyArray<readonly [string, string]> {
  return [
    pair(raw.root, "root"),
    pair(raw.apiKeys, "apiKeys"),
    ...Object.entries(raw.retired),
    ...Object.entries(raw.sections).map(
      ([section, destination]) => [`/platform/${section}`, destination] as const,
    ),
  ];
}
