import { PROVISIONED_CAPABILITIES } from "@/lib/catalog/provisioned-catalog.generated";
import { SERVICE_INVENTORY, summariseServices } from "@/lib/services/service-inventory";

/**
 * Spine Fabric store read model.
 *
 * The store has fifteen designed screens and no contract. Rather than render fifteen empty pages, this model states what
 * the repository can prove about the store today — which services implement it, how they are released and bound, and
 * which capabilities advertise context — and then declares every store-level fact (records, entities, relationships,
 * indexes, buckets) unmeasured, because `GET /api/v1/fabric/store/*` does not exist.
 *
 * The surfaces below are the approved designs from the coded registry page, carried as data so the screen can show
 * design coverage honestly: fifteen designed, zero built.
 */

export type FigureState = "read" | "declared" | "not-measured";

export interface Figure {
  id: string;
  label: string;
  value: number | null;
  state: FigureState;
  note: string;
}

/** Service ids that implement the store, matched against the generated service inventory. */
const STORE_SERVICES = ["spine", "store", "schema-ai", "projection", "context", "context-fetch", "knowledge"];

interface StoreSurface {
  code: string;
  title: string;
  designId: string;
  built: false;
}

/** The fifteen approved store screens (UX Pilot page Pm8OPC1phTS2h0BRASEg, PLT-SFS-*). */
const SURFACES: StoreSurface[] = [
  { code: "PLT-SFS-001", title: "Store overview", designId: "Kv4zxpCn72D1GUn0lNLh", built: false },
  { code: "PLT-SFS-002", title: "JSONB store — collection explorer", designId: "QpnNBf0UXkzfn6EdzypB", built: false },
  { code: "PLT-SFS-003", title: "JSONB store — record inspector", designId: "785uZkJjeeINOQOjkf6I", built: false },
  { code: "PLT-SFS-004", title: "Entity store — canonical explorer", designId: "YEK2WhRt3ZPW3jujUroW", built: false },
  { code: "PLT-SFS-005", title: "Relationship store — lineage", designId: "e5SIYng9EuiNXC9Ewhpy", built: false },
  { code: "PLT-SFS-007", title: "Adaptive schema registry", designId: "4YDqIi9rrgDrRdbZ4bVl", built: false },
  { code: "PLT-SFS-008", title: "Schema evolution review", designId: "mUPOXOJ4rRGXpkMbtkNJ", built: false },
  { code: "PLT-SFS-009", title: "Projection store", designId: "uALi4uYaDCXkt4axt2mg", built: false },
  { code: "PLT-SFS-010", title: "Object storage", designId: "3uPO9vqYf1nZVRsbNIXD", built: false },
  { code: "PLT-SFS-011", title: "Bucket manager — buckets", designId: "qU5lZfejBzBWTnElGXJk", built: false },
  { code: "PLT-SFS-012", title: "Bucket manager — objects", designId: "TSW1Tim4c3mS8DuXN8yV", built: false },
  { code: "PLT-SFS-015", title: "Vector indexes", designId: "ID920uIP8LrorCTFEncs", built: false },
  { code: "PLT-SFS-016", title: "Semantic search — playground", designId: "BbRaGVlGBFSXVBdZA6g4", built: false },
  { code: "PLT-SFS-022", title: "Storage policies", designId: "bI8GDByNzm4CB2QrVqPA", built: false },
  { code: "PLT-SFS-023", title: "Usage & health", designId: "Ix5EqfdkEgi259DNJ8O5", built: false },
];

export interface StoreService {
  id: string;
  worker: string;
  config: string;
  environments: string;
  bindings: string;
  releaseUnit: boolean;
}

export interface SpineFabricRead {
  kpis: Figure[];
  services: StoreService[];
  serviceCount: number;
  surfaces: StoreSurface[];
  surfaceCount: number;
  contextCapabilities: number;
  unmeasured: { fact: string; contract: string }[];
}

export function readSpineFabric(): SpineFabricRead {
  const summary = summariseServices();
  const services = SERVICE_INVENTORY.services.filter((service) =>
    STORE_SERVICES.some((token) => service.id === token || service.worker.startsWith(token))
  );

  const contextCapabilities = PROVISIONED_CAPABILITIES.filter((capability) => capability.domain === "context").length;

  return {
    kpis: [
      {
        id: "services",
        label: "Store services",
        value: services.length,
        state: "declared",
        note: `${summary.total} services in the estate · ${services.filter((service) => service.releaseUnit).length} release units`,
      },
      {
        id: "capabilities",
        label: "Context capabilities",
        value: contextCapabilities,
        state: "declared",
        note: `of ${PROVISIONED_CAPABILITIES.length} provisioned capabilities`,
      },
      {
        id: "surfaces",
        label: "Designed surfaces",
        value: SURFACES.length,
        state: "declared",
        note: "approved frames PLT-SFS-001…023 · none built",
      },
      {
        id: "records",
        label: "Records stored",
        value: null,
        state: "not-measured",
        note: "needs GET /api/v1/fabric/store/stats",
      },
      {
        id: "entities",
        label: "Canonical entities",
        value: null,
        state: "not-measured",
        note: "needs GET /api/v1/fabric/entities",
      },
      {
        id: "indexes",
        label: "Vector indexes",
        value: null,
        state: "not-measured",
        note: "needs GET /api/v1/fabric/indexes",
      },
    ],

    services: services.map((service) => ({
      id: service.id,
      worker: service.worker,
      config: service.config,
      environments: service.environments.length ? service.environments.join(" · ") : "none declared",
      bindings: `${service.bindings.total} declared`,
      releaseUnit: service.releaseUnit,
    })),
    serviceCount: services.length,

    surfaces: SURFACES,
    surfaceCount: SURFACES.length,

    contextCapabilities,

    unmeasured: [
      { fact: "Record and object counts per store", contract: "GET /api/v1/fabric/store/stats" },
      { fact: "Canonical entities and their relationships", contract: "GET /api/v1/fabric/entities" },
      { fact: "Schema registry versions and evolution reviews", contract: "GET /api/v1/fabric/schemas" },
      { fact: "Vector index names, dimensions and freshness", contract: "GET /api/v1/fabric/indexes" },
      { fact: "Storage policies and retention state", contract: "GET /api/v1/fabric/policies" },
    ],
  };
}
