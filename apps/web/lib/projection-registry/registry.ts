import type { ProjectionId, ProjectionManifest, ViewManifest } from "./types";
import { completeProjectionManifest } from "./complete-manifest";
import { founder as founderBase } from "./work/founder";
import { sales as salesBase } from "./work/sales";
import { marketing as marketingBase } from "./work/marketing";
import { finance as financeBase } from "./work/finance";
import { engineering as engineeringBase } from "./work/engineering";
import { accountSuccess as accountSuccessBase } from "./work/account-success";
import { technicalAccountSuccess as technicalAccountSuccessBase } from "./work/technical-account-success";
import { businessIntelligence as businessIntelligenceBase } from "./work/business-intelligence";
import { campaigns as campaignsBase } from "./work/campaigns";
import { knowledgeManagement as knowledgeManagementBase } from "./work/knowledge-management";
import { support as supportBase } from "./work/support";
import { brandstore as brandstoreBase } from "./work/brandstore";
import { bookOfRecords as bookOfRecordsBase } from "./work/book-of-records";
import { ops as opsBase } from "./work/ops";

const founder = completeProjectionManifest(founderBase);
const sales = completeProjectionManifest(salesBase);
const marketing = completeProjectionManifest(marketingBase);
const finance = completeProjectionManifest(financeBase);
const engineering = completeProjectionManifest(engineeringBase);
const accountSuccess = completeProjectionManifest(accountSuccessBase);
const technicalAccountSuccess = completeProjectionManifest(technicalAccountSuccessBase);
const businessIntelligence = completeProjectionManifest(businessIntelligenceBase);
const campaigns = completeProjectionManifest(campaignsBase);
const knowledgeManagement = completeProjectionManifest(knowledgeManagementBase);
const support = completeProjectionManifest(supportBase);
const brandstore = completeProjectionManifest(brandstoreBase);
const bookOfRecords = completeProjectionManifest(bookOfRecordsBase);
const ops = completeProjectionManifest(opsBase);

export const PROJECTION_REGISTRY: Record<ProjectionId, ProjectionManifest> = {
  founder,
  sales,
  marketing,
  finance,
  engineering,
  "account-success": accountSuccess,
  "technical-account-success": technicalAccountSuccess,
  "business-intelligence": businessIntelligence,
  campaigns,
  "knowledge-management": knowledgeManagement,
  support,
  brandstore,
  "book-of-records": bookOfRecords,
  ops,
};

export function getProjection(id: ProjectionId): ProjectionManifest {
  return PROJECTION_REGISTRY[id];
}

export function getProjectionOrNull(id: string): ProjectionManifest | null {
  return (PROJECTION_REGISTRY as Record<string, ProjectionManifest>)[id] ?? null;
}

export function getViewByPath(projectionId: ProjectionId, viewPath: string): ViewManifest | null {
  const manifest = PROJECTION_REGISTRY[projectionId];
  if (!manifest) return null;
  return manifest.views.find((v) => v.path === viewPath) ?? null;
}

export function getAllProjectionIds(): ProjectionId[] {
  return Object.keys(PROJECTION_REGISTRY) as ProjectionId[];
}

export function getAllProjections(): ProjectionManifest[] {
  return Object.values(PROJECTION_REGISTRY);
}

export { type ProjectionId, type ProjectionManifest, type ViewManifest } from "./types";
export { resolveProjectionFromHost, isReservedHost, HOST_TO_PROJECTION } from "./hosts";
