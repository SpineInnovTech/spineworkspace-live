import type { ProjectionId, ProjectionManifest, ViewManifest } from "./types";
import { completeProjectionManifest } from "./complete-manifest";
import { founder as founderBase } from "./work/founder";
import { sales as salesBase } from "./work/sales";
import { customerSuccess as customerSuccessBase } from "./work/customer-success";
import { accountSuccess as accountSuccessBase } from "./work/account-success";
import { technicalAccountSuccess as technicalAccountSuccessBase } from "./work/technical-account-success";
import { marketing as marketingBase } from "./work/marketing";
import { campaigns as campaignsBase } from "./work/campaigns";
import { finance as financeBase } from "./work/finance";
import { operations as operationsBase } from "./work/operations";
import { product as productBase } from "./work/product";
import { engineering as engineeringBase } from "./work/engineering";
import { support as supportBase } from "./work/support";
import { revops as revopsBase } from "./work/revops";
import { businessIntelligence as businessIntelligenceBase } from "./work/business-intelligence";
import { knowledgeManagement as knowledgeManagementBase } from "./work/knowledge-management";
import { people as peopleBase } from "./work/people";
import { projects as projectsBase } from "./work/projects";
import { legal as legalBase } from "./work/legal";
import { executive as executiveBase } from "./work/executive";
import { brandstore as brandstoreBase } from "./work/brandstore";
import { bookOfRecords as bookOfRecordsBase } from "./work/book-of-records";
import { ops as opsBase } from "./work/ops";

const founder = completeProjectionManifest(founderBase);
const sales = completeProjectionManifest(salesBase);
const customerSuccess = completeProjectionManifest(customerSuccessBase);
const accountSuccess = completeProjectionManifest(accountSuccessBase);
const technicalAccountSuccess = completeProjectionManifest(technicalAccountSuccessBase);
const marketing = completeProjectionManifest(marketingBase);
const campaigns = completeProjectionManifest(campaignsBase);
const finance = completeProjectionManifest(financeBase);
const operations = completeProjectionManifest(operationsBase);
const product = completeProjectionManifest(productBase);
const engineering = completeProjectionManifest(engineeringBase);
const support = completeProjectionManifest(supportBase);
const revops = completeProjectionManifest(revopsBase);
const businessIntelligence = completeProjectionManifest(businessIntelligenceBase);
const knowledgeManagement = completeProjectionManifest(knowledgeManagementBase);
const people = completeProjectionManifest(peopleBase);
const projects = completeProjectionManifest(projectsBase);
const legal = completeProjectionManifest(legalBase);
const executive = completeProjectionManifest(executiveBase);
const brandstore = completeProjectionManifest(brandstoreBase);
const bookOfRecords = completeProjectionManifest(bookOfRecordsBase);
const ops = completeProjectionManifest(opsBase);

export const PROJECTION_REGISTRY: Record<ProjectionId, ProjectionManifest> = {
  founder,
  sales,
  "customer-success": customerSuccess,
  "account-success": accountSuccess,
  "technical-account-success": technicalAccountSuccess,
  marketing,
  campaigns,
  finance,
  operations,
  product,
  engineering,
  support,
  revops,
  "business-intelligence": businessIntelligence,
  "knowledge-management": knowledgeManagement,
  people,
  projects,
  legal,
  executive,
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
