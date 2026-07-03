export function resolveEntityType(enriched: any) {
  console.log('[Normalizer Stage 3] Resolving normalized entity type');
  const type = enriched.detectedTraits.includes('contact') ? 'CustomerContact' : 'SystemSignal';
  return { ...enriched, resolvedType: type };
}
