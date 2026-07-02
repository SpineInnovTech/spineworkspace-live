export function emitCanonical(validated: any) {
  console.log('[Normalizer Stage 8] Generating final Spine record payload');
  return {
    ssoc_id: validated.ssocId,
    entity_type: validated.resolvedType,
    source: validated.source || 'connector-sync',
    normalized_data: JSON.stringify(validated),
    emitted_at: new Date().toISOString()
  };
}
