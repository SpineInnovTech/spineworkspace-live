export async function searchOrgMemory(query: string, tenantId: string) {
  return [{ id: 'mem-org-1', tenantId, content: query, rank: 92 }];
}

export async function searchPersonalMemory(query: string, tenantId: string) {
  return [{ id: 'mem-pers-1', tenantId, content: query }];
}
