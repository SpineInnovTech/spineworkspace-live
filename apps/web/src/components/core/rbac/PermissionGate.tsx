"use client";

import React from "react";
import {
  usePermission,
  useAllPermissions,
  useAnyPermission,
  useRole,
  useAnyRole,
} from "@/hooks/use-rbac";
import { useSchemaGovernance, requiresMemoryApproval } from "@/hooks/use-schema-governance";
import { useSpineSchema } from "@/contexts/spine-schema-context";

// ============================================================================
// Permission Gate Components
// ============================================================================

interface PermissionGateProps {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loading?: React.ReactNode;
}

/**
 * Gate component that only renders children if user has the specified permission
 *
 * @example
 * ```tsx
 * <PermissionGate permission="account:delete">
 *   <DeleteAccountButton />
 * </PermissionGate>
 * ```
 */
export function PermissionGate({
  permission,
  children,
  fallback = null,
  loading = null,
}: PermissionGateProps) {
  const { allowed, isLoading } = usePermission(permission);

  if (isLoading) return <>{loading}</>;
  if (!allowed) return <>{fallback}</>;

  return <>{children}</>;
}

interface AllPermissionsGateProps {
  permissions: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loading?: React.ReactNode;
}

/**
 * Gate component that only renders children if user has ALL of the specified permissions
 *
 * @example
 * ```tsx
 * <AllPermissionsGate permissions={['account:read', 'account:update']}>
 *   <EditAccountForm />
 * </AllPermissionsGate>
 * ```
 */
export function AllPermissionsGate({
  permissions,
  children,
  fallback = null,
  loading = null,
}: AllPermissionsGateProps) {
  const { allowed, isLoading } = useAllPermissions(permissions);

  if (isLoading) return <>{loading}</>;
  if (!allowed) return <>{fallback}</>;

  return <>{children}</>;
}

interface AnyPermissionGateProps {
  permissions: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loading?: React.ReactNode;
}

/**
 * Gate component that only renders children if user has ANY of the specified permissions
 *
 * @example
 * ```tsx
 * <AnyPermissionGate permissions={['account:admin', 'account:update']}>
 *   <EditAccountButton />
 * </AnyPermissionGate>
 * ```
 */
export function AnyPermissionGate({
  permissions,
  children,
  fallback = null,
  loading = null,
}: AnyPermissionGateProps) {
  const { allowed, isLoading } = useAnyPermission(permissions);

  if (isLoading) return <>{loading}</>;
  if (!allowed) return <>{fallback}</>;

  return <>{children}</>;
}

interface RoleGateProps {
  role: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loading?: React.ReactNode;
}

/**
 * Gate component that only renders children if user has the specified role
 *
 * @example
 * ```tsx
 * <RoleGate role="Admin">
 *   <AdminPanel />
 * </RoleGate>
 * ```
 */
export function RoleGate({ role, children, fallback = null, loading = null }: RoleGateProps) {
  const { hasAnyRole: hasRole, isLoading } = useAnyRole([role]);

  if (isLoading) return <>{loading}</>;
  if (!hasRole) return <>{fallback}</>;

  return <>{children}</>;
}

interface AnyRoleGateProps {
  roles: string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loading?: React.ReactNode;
}

/**
 * Gate component that only renders children if user has ANY of the specified roles
 *
 * @example
 * ```tsx
 * <AnyRoleGate roles={['Admin', 'Manager']}>
 *   <ManagementPanel />
 * </AnyRoleGate>
 * ```
 */
export function AnyRoleGate({
  roles,
  children,
  fallback = null,
  loading = null,
}: AnyRoleGateProps) {
  const { hasAnyRole, isLoading } = useAnyRole(roles);

  if (isLoading) return <>{loading}</>;
  if (!hasAnyRole) return <>{fallback}</>;

  return <>{children}</>;
}

// ============================================================================
// Governance Gates (Adaptive Workbench)
// ============================================================================

interface GovernanceGateProps {
  memoryCategory: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  requiresApprovalUI?: React.ReactNode;
}

/**
 * Gate component that enforces governance posture for memory operations.
 * 
 * In conservative industries (healthcare, finance), sensitive memory categories
 * require human approval before access or modification.
 * 
 * @example
 * ```tsx
 * <GovernanceGate memoryCategory="PHI">
 *   <PatientDataEditor />
 * </GovernanceGate>
 * ```
 */
export function GovernanceGate({
  memoryCategory,
  children,
  fallback = null,
  requiresApprovalUI = <ApprovalRequiredNotice category={memoryCategory} />,
}: GovernanceGateProps) {
  const { schema } = useSpineSchema();
  const gov = useSchemaGovernance();

  const requiresApproval = requiresMemoryApproval(schema, memoryCategory);

  // If approval is required and industry is conservative, show approval gate
  if (requiresApproval && gov.isConservativeIndustry) {
    return <>{requiresApprovalUI}</>;
  }

  // Otherwise allow access
  return <>{children}</>;
}

interface ApprovalRequiredNoticeProps {
  category: string;
}

function ApprovalRequiredNotice({ category }: ApprovalRequiredNoticeProps) {
  return (
    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
      <h3 className="font-semibold text-amber-900">Approval Required</h3>
      <p className="text-amber-800 text-sm mt-1">
        Access to <span className="font-medium">{category}</span> requires manager approval in your organization.
      </p>
      <p className="text-amber-700 text-xs mt-2">
        Contact your administrator to request access.
      </p>
    </div>
  );
}

interface ConservativeModeGateProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  message?: string;
}

/**
 * Gate that only renders children if the user's organization is NOT in conservative mode.
 * Use to hide features that conflict with strict governance (e.g., auto-promotion).
 * 
 * @example
 * ```tsx
 * <ConservativeModeGate fallback={<AutoPromotionDisabledNotice />}>
 *   <AutoPromotionToggle />
 * </ConservativeModeGate>
 * ```
 */
export function ConservativeModeGate({
  children,
  fallback = null,
  message = "This feature is not available in conservative governance mode",
}: ConservativeModeGateProps) {
  const gov = useSchemaGovernance();

  if (gov.isConservativeIndustry) {
    return fallback ? <>{fallback}</> : <div className="text-xs text-gray-500">{message}</div>;
  }

  return <>{children}</>;
}
