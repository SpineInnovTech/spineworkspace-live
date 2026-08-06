// Admin preview mode - allows administrators to preview any role/dept/industry combination

import { getDataProvider } from '@/lib/data';
import type { Role, Department, Industry, UserProfile } from '@/lib/data/types';

export interface AdminPreviewConfig {
  role: Role;
  department: Department;
  industry: Industry;
  adminUserId: string;
}

/**
 * Create a preview UserProfile for an admin to preview
 * This doesn't persist - it's for testing/previewing only
 */
export async function createAdminPreviewProfile(
  config: AdminPreviewConfig,
  tenantId: string
): Promise<UserProfile> {
  const provider = getDataProvider();

  // Verify admin user exists and has admin role
  const adminProfile = await provider.profiles.get(config.adminUserId);
  if (!adminProfile || adminProfile.role !== 'admin') {
    throw new Error('Only administrators can use preview mode');
  }

  // Create a temporary preview profile (not persisted)
  const previewProfile: UserProfile = {
    id: `preview-${config.adminUserId}`,
    userId: `preview-${config.adminUserId}`,
    tenantId,
    name: `[PREVIEW] ${adminProfile.name}`,
    email: adminProfile.email,
    role: config.role,
    department: config.department,
    industry: config.industry,
    onboardedAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return previewProfile;
}

/**
 * Get a list of all possible role/dept/industry combinations for preview
 */
export function getAvailablePreviewCombinations() {
  const roles: Role[] = [
    'founder',
    'sales-rep',
    'sales-manager',
    'cs-manager',
    'marketing',
    'finance',
    'operations',
    'product',
    'engineering',
    'admin',
  ];

  const departments: Department[] = [
    'engineering',
    'sales',
    'marketing',
    'operations',
    'finance',
    'cs',
    'product',
    'leadership',
  ];

  const industries: Industry[] = [
    'saas',
    'healthcare',
    'fintech',
    'other',
  ];

  return { roles, departments, industries };
}

/**
 * Validate a role/dept/industry combination
 */
export function validatePreviewCombination(
  role: Role,
  department: Department,
  industry: Industry
): boolean {
  const valid = getAvailablePreviewCombinations();
  return (
    valid.roles.includes(role) &&
    valid.departments.includes(department) &&
    valid.industries.includes(industry)
  );
}
