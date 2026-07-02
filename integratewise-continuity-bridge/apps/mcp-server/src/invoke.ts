export async function executeMcpTool(toolName: string, args: Record<string, any>, tenantId: string): Promise<any> {
  console.log(`[McpInvoke] Executing tool: ${toolName} for tenant: ${tenantId}`);
  if (toolName === 'spine_entity_get') {
    return { id: args.id, tenantId, name: 'Acme Corp CS Account', status: 'active' };
  }
  throw new Error('Tool not found');
}
