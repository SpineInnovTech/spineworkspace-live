import type { CompiledConfiguration, ConfigurationSelection, InfrastructureProviderOption } from "../types";

export const seedProviderOptions: InfrastructureProviderOption[] = [
  { id: "host_vercel", kind: "hosting", name: "Vercel", description: "Edge-first hosting with zero-config deploys.", recommended: true, region: "global" },
  { id: "host_aws", kind: "hosting", name: "AWS", description: "Full control over compute and networking.", region: "us-east-1" },
  { id: "host_gcp", kind: "hosting", name: "Google Cloud", description: "BigQuery-adjacent hosting for data-heavy workspaces.", region: "us-central1" },

  { id: "idp_clerk", kind: "identity", name: "Clerk", description: "Managed auth with SSO and org support.", recommended: true, region: "global" },
  { id: "idp_okta", kind: "identity", name: "Okta", description: "Enterprise SSO and directory sync.", region: "global" },
  { id: "idp_azuread", kind: "identity", name: "Microsoft Entra ID", description: "Native fit for Microsoft-first orgs.", region: "global" },

  { id: "store_s3", kind: "storage", name: "Amazon S3", description: "Durable object storage for raw and staged data.", recommended: true, region: "us-east-1" },
  { id: "store_r2", kind: "storage", name: "Cloudflare R2", description: "Zero egress-fee object storage.", region: "global" },
  { id: "store_gcs", kind: "storage", name: "Google Cloud Storage", description: "Object storage co-located with BigQuery.", region: "us-central1" },

  { id: "vec_pinecone", kind: "vector_index", name: "Pinecone", description: "Managed vector index for the Adaptive Spine.", recommended: true, region: "us-east-1" },
  { id: "vec_pgvector", kind: "vector_index", name: "pgvector", description: "Vector search inside your existing Postgres.", region: "self-hosted" },
];

export const seedConfigurationSelection: ConfigurationSelection = {
  hostingProviderId: "host_vercel",
  identityProviderId: "idp_clerk",
  storageProviderId: "store_s3",
  vectorIndexProviderId: "vec_pinecone",
  dataResidency: "us",
  retentionDays: 365,
};

export const seedCompiledConfiguration: CompiledConfiguration = {
  compiledAt: "2026-07-11T20:04:00Z",
  version: "1.4.0",
  checksum: "cfg_9f2a41c7",
  selection: seedConfigurationSelection,
  warnings: [],
};
