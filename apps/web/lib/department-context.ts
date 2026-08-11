/**
 * Department context — backward-compatible bridge over the Projection Registry.
 *
 * DepartmentSlug is now an alias for ProjectionId.
 * DepartmentDefinition and WorkViewDefinition are derived from ProjectionManifest.
 * The subdomain resolves to a ProjectionId via the host resolver.
 *
 *   projection = f(role, department, industry, workspace_policy)
 */

import {
  type ProjectionId,
  type ProjectionManifest,
  PROJECTION_REGISTRY,
  getProjectionOrNull,
} from "./projection-registry/registry";
import { HOST_TO_PROJECTION } from "./projection-registry/hosts";

export type DepartmentSlug = ProjectionId;

export interface WorkViewDefinition {
  id: string;
  label: string;
  href: string;
  icon: string;
  description: string;
}

export interface DepartmentDefinition {
  slug: DepartmentSlug;
  name: string;
  description: string;
  icon: string;
  color: string;
  subdomain: string;
  workViews: WorkViewDefinition[];
}

function manifestToDepartment(m: ProjectionManifest): DepartmentDefinition {
  return {
    slug: m.id,
    name: m.name,
    description: m.description,
    icon: m.icon,
    color: m.color,
    subdomain: m.host,
    workViews: m.views.map((v) => ({
      id: v.id,
      label: v.label,
      href: `/${v.path}`,
      icon: v.icon,
      description: v.description,
    })),
  };
}

export const DEPARTMENT_REGISTRY: Record<DepartmentSlug, DepartmentDefinition> = Object.fromEntries(
  Object.entries(PROJECTION_REGISTRY).map(([id, manifest]) => [id, manifestToDepartment(manifest)])
) as Record<DepartmentSlug, DepartmentDefinition>;

export const SUBDOMAIN_TO_DEPARTMENT: Record<string, DepartmentSlug> = HOST_TO_PROJECTION as Record<
  string,
  DepartmentSlug
>;

export function getDepartmentBySubdomain(subdomain: string): DepartmentDefinition | undefined {
  const slug = SUBDOMAIN_TO_DEPARTMENT[subdomain];
  return slug ? DEPARTMENT_REGISTRY[slug] : undefined;
}

export function getDepartmentBySlug(slug: DepartmentSlug): DepartmentDefinition {
  return DEPARTMENT_REGISTRY[slug];
}

export function getDepartmentFromProjection(id: string): DepartmentDefinition | null {
  const manifest = getProjectionOrNull(id);
  return manifest ? manifestToDepartment(manifest) : null;
}
