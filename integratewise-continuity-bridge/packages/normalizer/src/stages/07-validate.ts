export function validateCanonical(enriched: any) {
  console.log('[Normalizer Stage 7] Validating strict compliance schema');
  if (!enriched.ssocId) throw new Error('Normalization Failure: Missing SSOC identifier');
  return { ...enriched, isValid: true };
}
