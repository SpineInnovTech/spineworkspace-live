export async function searchKnowledge(query: string, tenantId: string) {
  return [{ id: 'k-1', content: 'Doc details for: ' + query }];
}

export async function getKnowledgeDoc(id: string) {
  return { id, title: 'Knowledge canonical file' };
}
