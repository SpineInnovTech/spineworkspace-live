import { createHash } from "node:crypto";

export const MARKETPLACE_REVISION = "f280b53e8f77b9182da70d585d5a7b2fe9825506";
export const MARKETPLACE_SOURCE = `https://github.com/NirmalPrinceJ/spine-marketplace/tree/${MARKETPLACE_REVISION}/marketplace`;
export const GATEWAY_CATALOG = "https://gateway.spineworkspace.com/api/v1/connectors/catalog";
const raw = `https://raw.githubusercontent.com/NirmalPrinceJ/spine-marketplace/${MARKETPLACE_REVISION}/marketplace`;
const artifacts = {
  external: "external/marketplace.json",
  internal: "internal/marketplace.json",
  domainPacks: "internal/domain-packs.json",
  profilesExternal: "profiles/external.json",
} as const;

type RecordValue = Record<string, unknown>;
const record = (value: unknown): RecordValue =>
  value !== null && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : {};
const array = (value: unknown): unknown[] => Array.isArray(value) ? value : [];
const text = (value: unknown) => typeof value === "string" ? value : "";
const strings = (value: unknown) => array(value).filter((item): item is string => typeof item === "string");

async function artifact(path: string, digest?: string) {
  const response = await fetch(`${raw}/${path}`, { cache: "force-cache", signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error("Marketplace artifact unavailable");
  const bytes = await response.text();
  if (digest && `sha256:${createHash("sha256").update(bytes).digest("hex")}` !== digest) {
    throw new Error("Marketplace artifact checksum does not match");
  }
  return record(JSON.parse(bytes));
}

export function projectPublicMarketplace(external: RecordValue, internal: RecordValue, packs: RecordValue, profile: RecordValue, supplemental: RecordValue[] = []) {
  const admitted = new Set(profile.profile === "external" && profile.published === true ? strings(profile.packages) : []);
  const domains = array(packs.packs).map(record).map(pack => ({
    id: text(pack.id),
    label: text(pack.name),
    aliases: strings(pack.projectionSlugs),
    entries: new Set([text(pack.workbenchId), ...strings(pack.skillIds), ...strings(pack.workflowIds)]),
  })).filter(domain => domain.id && domain.label);
  const source = [...array(external.shelves).flatMap(shelf => array(record(shelf).entries)), ...array(internal.packages)].map(record);
  const detailsById = new Map(supplemental.flatMap(document => array(document.packages).map(record))
    .filter(item => item.published === true && strings(item.profiles).includes("external"))
    .map(item => [text(item.id), item]));
  const listings = source.flatMap(entry => {
    const id = text(entry.id);
    const name = text(entry.name);
    if (!admitted.has(id) || !strings(entry.profiles).includes("external") || entry.published !== true || !name) return [];
    const detail = detailsById.get(id) ?? {};
    const approval = record(detail.approval);
    const scope = [text(entry.domainId), text(entry.domainSlug), text(entry.surfaceSlug), ...strings(entry.domains)];
    return [{
      id, name,
      kind: text(entry.kind),
      category: text(entry.category) || text(entry.kind),
      description: text(detail.note) || text(entry.description) || text(entry.note),
      domains: domains.filter(domain => domain.entries.has(id) || scope.includes(domain.id) || domain.aliases.some(alias => scope.includes(alias))).map(domain => domain.label),
      details: [
        ["Version", text(entry.version)],
        ["Permissions", strings(entry.permissions).join(", ")],
        ["Dependencies", [...strings(entry.dependencies), ...strings(detail.skillIds), ...strings(detail.supportedConnectorIds), text(entry.linkedConnector)].filter(Boolean).join(", ")],
        ["Compatibility", strings(entry.deploymentModes).join(", ") || strings(entry.supportedEnvironments).join(", ")],
        ["Authorization methods", strings(entry.authMethods).join(", ")],
        ["Connection options", strings(entry.routes).join(", ")],
        ["Capabilities", [...strings(entry.capabilities), ...strings(detail.capabilityIds)].join(", ")],
        ["Required context", strings(detail.reads).join(", ")],
        ["Approval", [text(approval.reviewer), text(approval.requiredFor)].filter(Boolean).join(" — ")],
        ["Expected output", text(detail.output)],
        ["Verification", text(detail.verification)],
        ["Source availability", text(entry.availability).replaceAll("_", " ")],
      ] as const,
      availability: entry.installable === true && strings(entry.installableFor).includes("external")
        ? "Eligibility recorded in snapshot" : "Discovery only · not verified for installation",
    }];
  }).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  if (!admitted.size || listings.length !== admitted.size || new Set(listings.map(listing => listing.id)).size !== admitted.size || !domains.length) {
    throw new Error("Marketplace public projection is incomplete");
  }
  return { listings, domains: domains.map(({ label }) => label), sourceTotal: source.length };
}

export type MarketplaceListing = ReturnType<typeof projectPublicMarketplace>["listings"][number];

export async function loadPublicMarketplace() {
  const catalog = await artifact("catalog.json");
  const digests = record(record(catalog.provenance).artifacts);
  const verified = (key: keyof typeof artifacts) => {
    const digest = text(digests[key]);
    if (!/^sha256:[a-f0-9]{64}$/.test(digest)) throw new Error("Marketplace digest missing");
    return artifact(artifacts[key], digest);
  };
  const [external, internal, domainPacks, profile, skills, workflows] = await Promise.all([
    verified("external"), verified("internal"), verified("domainPacks"), verified("profilesExternal"),
    // Revision-pinned supplemental detail is not used for public admission or installability.
    artifact("internal/skills.json").catch(() => ({})), artifact("internal/workflows.json").catch(() => ({})),
  ]);
  return projectPublicMarketplace(external, internal, domainPacks, profile, [skills, workflows]);
}

export function filterMarketplace(listings: MarketplaceListing[], query: string, category: string, domain: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return listings.filter(listing => {
    const indexed = [listing.name, listing.id, listing.kind, listing.description, listing.category, ...listing.domains, ...listing.details.map(([, value]) => value)].join(" ").toLowerCase();
    return (!category || listing.category.toLowerCase() === category.toLowerCase())
      && (!domain || listing.domains.some(label => label.toLowerCase() === domain.toLowerCase()))
      && words.every(word => indexed.includes(word));
  });
}
