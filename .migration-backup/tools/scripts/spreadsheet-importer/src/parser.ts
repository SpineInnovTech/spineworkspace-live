import {
  readSheet,
  parseRows,
  splitTokens,
  toLowerSnake,
  toKebab,
  findHeaderByExact,
} from "./spreadsheet.js";
import { ROLE_MASTER_WORKBOOK, TENANT_LINKED_VIEWS_WORKBOOK } from "./paths.js";
import type {
  RoleIndexEntry,
  ViewRegistryEntry,
  RoleEntityCoverageEntry,
  CanonicalLayerEntry,
  FrontendBackendChainEntry,
  UIPrimitiveEntry,
} from "./types.js";

function readFile(path: string, sheet: string) {
  return readSheet(path, sheet);
}

function parseYesNo(value: unknown): boolean {
  return typeof value === "string" && value.trim().toLowerCase() === "yes";
}

export function parseRoleIndex(): RoleIndexEntry[] {
  const rows = readFile(ROLE_MASTER_WORKBOOK, "Role Index");
  const headerIdx = findHeaderByExact(
    rows,
    (cell) => cell === "Role Key" || cell === "Role Workbook"
  );
  if (headerIdx < 0) throw new Error("Role Index header not found");

  const records = parseRows<Record<string, unknown>>(rows, headerIdx);
  return records.map((r) => {
    const roleKey = String(r["Role Key"] ?? "").trim();
    return {
      roleName: String(r["Role Workbook"] ?? "").trim(),
      roleKey,
      canonicalRoleId: toKebab(roleKey),
      department: String(r["Department"] ?? "").trim(),
      personas: splitTokens(r["Personas"]),
      primaryEntity: String(r["Primary Entity"] ?? "").trim(),
      entityCount: typeof r["Entities"] === "number" ? r["Entities"] : 0,
      connectorCategories: splitTokens(r["Connector Categories"]),
      workbookFile: String(r["Workbook File"] ?? "").trim(),
      status: String(r["Status"] ?? "").trim(),
    };
  });
}

export function parseViewRegistry(): ViewRegistryEntry[] {
  const rows = readFile(TENANT_LINKED_VIEWS_WORKBOOK, "View Registry");
  const headerIdx = findHeaderByExact(
    rows,
    (cell) => cell === "View ID" || cell === "Projection ID"
  );
  if (headerIdx < 0) throw new Error("View Registry header not found");

  const records = parseRows<Record<string, unknown>>(rows, headerIdx);
  return records
    .filter((r) => {
      const viewId = String(r["View ID"] ?? "").trim();
      // Skip title rows while keeping actual view rows.
      return (
        viewId.startsWith("business_operations") ||
        viewId.startsWith("customer_success") ||
        viewId.startsWith("sales") ||
        viewId.startsWith("support") ||
        viewId.startsWith("project_management") ||
        viewId.startsWith("marketing") ||
        viewId.startsWith("founder") ||
        viewId.startsWith("technology") ||
        viewId.startsWith("human_resources") ||
        viewId.startsWith("finance") ||
        viewId.startsWith("legal") ||
        viewId.startsWith("personal")
      );
    })
    .map((r) => {
      const viewId = String(r["View ID"] ?? "").trim();
      const roleKey = viewId.split(".")[0];
      return {
        viewId,
        roleDepartment: String(r["Role / Department"] ?? "").trim(),
        roleKey,
        section: String(r["Section"] ?? "").trim(),
        uiPattern: String(r["UI Pattern"] ?? "").trim(),
        priority: String(r["Priority"] ?? "").trim(),
        primaryRecords: splitTokens(r["Primary Records"]),
        acceptedAnchorKeys: splitTokens(r["Accepted Anchor Keys"]),
        tenantRoute: String(r["Tenant Route"] ?? "").trim(),
        contextScope: String(r["Context Scope"] ?? "").trim(),
        freshness: String(r["Freshness"] ?? "").trim(),
        editModel: String(r["Edit Model"] ?? "").trim(),
        twinTrigger: String(r["Twin Trigger"] ?? "").trim(),
        universalLinks: splitTokens(r["Universal Links"]),
        crossRoleLinks: typeof r["Cross-Role Links"] === "number" ? r["Cross-Role Links"] : null,
        returnBehavior: String(r["Return Behavior"] ?? "").trim(),
        projectionId: String(r["Projection ID"] ?? "").trim(),
        status: String(r["Status"] ?? "").trim(),
      };
    });
}

export function parseRoleEntityCoverage(): RoleEntityCoverageEntry[] {
  const rows = readFile(ROLE_MASTER_WORKBOOK, "Role Entity Matrix");
  const headerIdx = findHeaderByExact(rows, (cell) => cell === "Role" || cell === "Entity");
  if (headerIdx < 0) throw new Error("Role Entity Matrix header not found");

  const records = parseRows<Record<string, unknown>>(rows, headerIdx);
  return records.map((r) => {
    const roleKey = toLowerSnake(r["Role"]);
    return {
      roleKey,
      canonicalRoleId: toKebab(roleKey),
      department: String(r["Department"] ?? "").trim(),
      entity: String(r["Entity"] ?? "").trim(),
      flow: String(r["Flow"] ?? "").trim(),
      primaryEntity: String(r["Primary Entity"] ?? "").trim(),
      isPrimary: parseYesNo(r["Is Primary"]),
      connectorCategories: splitTokens(r["Connector Categories"]),
    };
  });
}

export function parseCanonicalLayers(): CanonicalLayerEntry[] {
  const rows = readFile(ROLE_MASTER_WORKBOOK, "Canonical Layers");
  const headerIdx = findHeaderByExact(rows, (cell) => cell === "Layer" || cell === "Plane");
  if (headerIdx < 0) return [];

  const records = parseRows<Record<string, unknown>>(rows, headerIdx);
  return records.map((r) => ({
    layer: String(r["Layer"] ?? "").trim(),
    responsibility: String(r["Responsibility"] ?? "").trim(),
    plane: String(r["Plane / Flow"] ?? "").trim(),
  }));
}

export function parseFrontendBackendChain(): FrontendBackendChainEntry[] {
  const rows = readFile(ROLE_MASTER_WORKBOOK, "Frontend Backend Chain");
  const headerIdx = findHeaderByExact(
    rows,
    (cell) => cell === "User / UI Event" || cell === "Canonical Backend Path"
  );
  if (headerIdx < 0) return [];

  const records = parseRows<Record<string, unknown>>(rows, headerIdx);
  return records.map((r) => ({
    userUiEvent: String(r["User / UI Event"] ?? "").trim(),
    canonicalBackendPath: String(r["Canonical Backend Path"] ?? "").trim(),
    mode: String(r["Mode"] ?? "").trim(),
  }));
}

export function parseUIPrimitives(): UIPrimitiveEntry[] {
  const rows = readFile(ROLE_MASTER_WORKBOOK, "UI Primitive Map");
  const headerIdx = findHeaderByExact(
    rows,
    (cell) => cell === "Primitive" || cell === "Backend Owner"
  );
  if (headerIdx < 0) return [];

  const records = parseRows<Record<string, unknown>>(rows, headerIdx);
  return records.map((r) => ({
    primitive: String(r["Primitive"] ?? "").trim(),
    purpose: String(r["Purpose"] ?? "").trim(),
    backendOwner: String(r["Backend Owner"] ?? "").trim(),
    crudInteraction: String(r["CRUD / Interaction"] ?? "").trim(),
  }));
}
