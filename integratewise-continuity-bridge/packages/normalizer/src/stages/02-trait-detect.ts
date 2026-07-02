export function detectTraits(parsed: any) {
  console.log('[Normalizer Stage 2] Detecting payload traits');
  const traits = [];
  if (parsed.email) traits.push('contact');
  if (parsed.amount) traits.push('transaction');
  return { ...parsed, detectedTraits: traits };
}
