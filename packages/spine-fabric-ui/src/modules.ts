/**
 * Spine Fabric modules: the founder's navigation (2026-12-02), one route each. Names and screens must match the
 * Master Screen Registry (`config/screens/fab.yaml`); `modules.test.ts` fails if they drift. Descriptions are the
 * founder's module responsibilities. `consoleRoutes` are the Platform Console pages that serve the module today;
 * they redirect here only once Spine Fabric has a live host (plan step 6c, founder approval for deployment).
 */
export type FabricArea =
  | "Home"
  | "Adaptive Schema"
  | "Structured Context"
  | "Relationships"
  | "Unstructured Context"
  | "Knowledge & Memory"
  | "Continuity"
  | "Data Quality"
  | "Storage & Governance";

export interface FabricModule {
  slug: string;
  name: string;
  area: FabricArea;
  description: string;
  screens: string[];
  consoleRoutes: `/${string}`[];
}

export const FABRIC_AREAS: FabricArea[] = [
  "Home",
  "Adaptive Schema",
  "Structured Context",
  "Relationships",
  "Unstructured Context",
  "Knowledge & Memory",
  "Continuity",
  "Data Quality",
  "Storage & Governance",
];

export const FABRIC_MODULES: FabricModule[] = [
  { slug: "", name: "Fabric Home", area: "Home", description: "The contextual data estate: readiness, stores and recent activity.", screens: ["Fabric Overview", "Context Readiness", "Data Estate", "Recent Activity"], consoleRoutes: ["/context"] },
  { slug: "adaptive-spine", name: "Adaptive Spine", area: "Adaptive Schema", description: "Schema management and evolution for the organization's canonical model.", screens: ["Schema Overview", "Canonical Schema", "Organization Schema", "Schema Explorer", "Schema Versions", "Schema Diff"], consoleRoutes: ["/configure/schemas"] },
  { slug: "schema-evolution", name: "Schema Evolution", area: "Adaptive Schema", description: "Proposed entities and relationships, their validation and approval, and migration history.", screens: ["Schema Proposals", "Proposed Entities", "Proposed Relationships", "Validation Results", "Schema Approval", "Migration History"], consoleRoutes: [] },
  { slug: "entity-store", name: "Entity Store", area: "Structured Context", description: "Normalized business entities.", screens: ["Entity Types", "Entity List", "Entity360", "Entity Details", "Entity History", "Entity Inspector"], consoleRoutes: [] },
  { slug: "jsonb-store", name: "JSONB Store", area: "Structured Context", description: "Structured and semi-structured records.", screens: ["Collections", "Collection Details", "JSONB Document Explorer", "Record Details", "JSON Viewer", "Query Explorer"], consoleRoutes: [] },
  { slug: "book-of-records", name: "Book of Records", area: "Structured Context", description: "Canonical business records, their versions and source evidence.", screens: ["Canonical Records", "Record Versions", "Record History", "Source Evidence", "Record Reconciliation"], consoleRoutes: ["/context"] },
  { slug: "context-bundles", name: "Context Bundles", area: "Structured Context", description: "The context assembled for a piece of work, and how it was composed.", screens: ["Context Bundle Registry", "Bundle Details", "Context Composition", "Context History"], consoleRoutes: [] },
  { slug: "projection-store", name: "Projection Store", area: "Structured Context", description: "Domain and application projections.", screens: ["Projection Registry", "Projection Details", "Domain Projections", "Projection Preview", "Projection Refresh History"], consoleRoutes: [] },
  { slug: "event-store", name: "Event Store", area: "Structured Context", description: "Business and operational events.", screens: ["Event Streams", "Event Explorer", "Event Details", "Event Timeline", "Event Correlation"], consoleRoutes: [] },
  { slug: "relationship-store", name: "Relationship Store", area: "Relationships", description: "Entity relationships and graphs.", screens: ["Relationship Explorer", "Relationship Graph", "Relationship Details", "Relationship Types"], consoleRoutes: ["/context/graph"] },
  { slug: "data-lineage", name: "Data Lineage", area: "Relationships", description: "Source provenance and traceability.", screens: ["Lineage Overview", "Source-to-Record Graph", "Transformation History", "Provenance Inspector"], consoleRoutes: ["/context/graph"] },
  { slug: "object-store", name: "Object Store", area: "Unstructured Context", description: "Files, documents and media in logical buckets.", screens: ["Object Overview", "Logical Buckets", "Bucket Details", "Object Browser", "Object Metadata"], consoleRoutes: [] },
  { slug: "files", name: "Files", area: "Unstructured Context", description: "Files and their processing.", screens: ["File Explorer", "File Details", "File Preview", "Upload", "Processing History"], consoleRoutes: [] },
  { slug: "documents", name: "Documents", area: "Unstructured Context", description: "Documents and the content extracted from them.", screens: ["Document Library", "Document Viewer", "Extracted Content", "Document Metadata", "Extraction Status"], consoleRoutes: [] },
  { slug: "media", name: "Media", area: "Unstructured Context", description: "Images, audio and video.", screens: ["Media Library", "Image Viewer", "Audio Viewer", "Video Viewer", "Media Metadata"], consoleRoutes: [] },
  { slug: "vector-store", name: "Vector Store", area: "Unstructured Context", description: "Embeddings and semantic retrieval.", screens: ["Vector Indexes", "Index Details", "Embedding Records", "Embedding Jobs", "Index Health"], consoleRoutes: [] },
  { slug: "semantic-search", name: "Semantic Search", area: "Unstructured Context", description: "Unified contextual retrieval.", screens: ["Semantic Search", "Hybrid Search", "Search Results", "Source Evidence", "Retrieval Inspector"], consoleRoutes: [] },
  { slug: "knowledge", name: "Living Knowledge Base", area: "Knowledge & Memory", description: "Organizational knowledge.", screens: ["Knowledge Home", "Knowledge Collections", "Knowledge Pages", "Knowledge Graph", "Source Documents"], consoleRoutes: ["/context/knowledge"] },
  { slug: "organization-memory", name: "Organization Memory", area: "Knowledge & Memory", description: "Shared business memory.", screens: ["Memory Overview", "Organizational Memory Records", "Decisions", "Business History"], consoleRoutes: ["/memory", "/context/memory-providers"] },
  { slug: "personal-memory", name: "Personal Memory", area: "Knowledge & Memory", description: "User-specific context.", screens: ["Personal Memory Records", "Preferences", "Work Context", "Memory History"], consoleRoutes: [] },
  { slug: "agentic-memory", name: "Agentic Memory", area: "Knowledge & Memory", description: "AI-generated contextual memory.", screens: ["Agent Observations", "Proposals", "Execution Context", "Outcomes", "Agent Memory History"], consoleRoutes: [] },
  { slug: "continuity", name: "Continuity", area: "Continuity", description: "Cross-session and cross-host continuity.", screens: ["Continuity Overview", "Sessions", "Checkpoints", "Cross-host History", "Resume Work", "Continuity Timeline"], consoleRoutes: ["/context/continuity"] },
  { slug: "triage", name: "Triage Queue", area: "Data Quality", description: "Classification, validation and reconciliation of incoming records.", screens: ["Incoming Records", "Classification", "Validation", "Duplicate Detection", "Conflict Resolution", "Memory Promotion"], consoleRoutes: ["/memory"] },
  { slug: "data-quality", name: "Data Quality", area: "Data Quality", description: "Completeness, freshness and consistency of the contextual estate.", screens: ["Quality Overview", "Completeness", "Freshness", "Consistency", "Duplicate Records", "Quality Issues"], consoleRoutes: [] },
  { slug: "reconciliation", name: "Reconciliation", area: "Data Quality", description: "Conflicts between sources and their resolution.", screens: ["Conflicts", "Reconciliation Queue", "Correction Proposals", "Resolution History"], consoleRoutes: [] },
  { slug: "storage", name: "Storage", area: "Storage & Governance", description: "Logical storage use and health by store and organization.", screens: ["Storage Overview", "Usage by Store", "Usage by Organization", "Logical Storage Health"], consoleRoutes: [] },
  { slug: "data-governance", name: "Data Governance", area: "Storage & Governance", description: "Access, retention and integrity.", screens: ["Access Policies", "Retention Policies", "Classification Policies", "Data Export", "Deletion Requests"], consoleRoutes: [] },
  { slug: "settings", name: "Fabric Settings", area: "Storage & Governance", description: "Schema, search, memory and processing preferences.", screens: ["Schema Preferences", "Search Preferences", "Memory Policies", "Processing Configuration"], consoleRoutes: [] },
];

export function moduleHref(module: FabricModule, basePath: "" | "/fabric" = ""): `/${string}` {
  return module.slug ? `${basePath}/${module.slug}` : basePath || "/";
}

export function findModule(slug: string): FabricModule | null {
  return FABRIC_MODULES.find((module) => module.slug === slug && slug !== "") ?? null;
}
