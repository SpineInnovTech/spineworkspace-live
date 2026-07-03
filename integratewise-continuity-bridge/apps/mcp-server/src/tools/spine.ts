export async function getEntity(id: string, tenantId: string) {
  return { id, tenantId, name: 'Acme Corp Spine Entity', source: 'salesforce' };
}

export async function searchEntities(query: string, tenantId: string) {
  return [{ id: 'ent-12', tenantId, name: query, source: 'slack' }];
}
