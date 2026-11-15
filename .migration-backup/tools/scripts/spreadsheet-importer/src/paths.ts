import { fileURLToPath } from "node:url";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Monorepo root, assuming the importer lives at
 * tools/scripts/spreadsheet-importer.
 */
export const MONOREPO_ROOT = path.resolve(__dirname, "../../../..");

export const DATA_DIR = path.join(MONOREPO_ROOT, "data");
export const ROLE_WORKBOOKS_DIR = path.join(
  MONOREPO_ROOT,
  "docs",
  "specifications",
  "surfaces",
  "role-workbench-package"
);

/** Master index workbook that lists every role. */
export const ROLE_MASTER_WORKBOOK = path.join(
  ROLE_WORKBOOKS_DIR,
  "SpineWorkspace_Definitive_Role_Workbench_Mapping_Master.xlsx"
);

/** Tenant-linked view registry workbook. */
export const TENANT_LINKED_VIEWS_WORKBOOK = path.join(
  DATA_DIR,
  "SpineWorkspace_Tenant_Linked_Views_Schema_v2.0-36492b.xlsx"
);

export const PACKAGES_ROOT = path.join(MONOREPO_ROOT, "packages");

export const GENERATED_PATHS = {
  workbenchConfig: {
    roles: path.join(PACKAGES_ROOT, "workbench-config", "src", "generated", "roles.ts"),
    navigation: path.join(PACKAGES_ROOT, "workbench-config", "src", "generated", "navigation.ts"),
  },
  spineSchema: path.join(PACKAGES_ROOT, "spine-schema", "src", "generated", "workbench-schema.ts"),
  spineEntities: path.join(
    PACKAGES_ROOT,
    "spine-entities",
    "src",
    "generated",
    "role-entity-coverage.ts"
  ),
} as const;
