export function withTenant<T extends { tenantId: string }>(query: T[], tenantId: string): T[] {
  return query.filter(row => row.tenantId === tenantId);
}
