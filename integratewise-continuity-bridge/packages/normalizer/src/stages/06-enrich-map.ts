export function enrichMetadata(linked: any) {
  console.log('[Normalizer Stage 6] Enriching entity metadata fields');
  return { ...linked, normalizedAt: new Date().toISOString() };
}
