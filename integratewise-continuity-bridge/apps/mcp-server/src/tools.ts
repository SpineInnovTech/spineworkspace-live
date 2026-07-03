export function getTenantToolCatalog(tenantId: string) {
  return [
    {
      name: 'spine_entity_get',
      description: 'Get Entity360 fields for a given tenant entity ID',
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Canonical UUID' }
        },
        required: ['id']
      }
    }
  ];
}
