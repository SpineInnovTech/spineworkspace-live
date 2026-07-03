export function resolveEntityIdentity(typed: any) {
  console.log('[Normalizer Stage 4] Matching SSOC identifier');
  const ssocId = typed.email || typed.uuid || typed.id || 'unresolved-identity';
  return { ...typed, ssocId };
}
