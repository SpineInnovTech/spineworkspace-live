export function linkRelationships(resolved: any) {
  console.log('[Normalizer Stage 5] Setting up entity graphs');
  return { ...resolved, linkedEntities: [resolved.ssocId] };
}
