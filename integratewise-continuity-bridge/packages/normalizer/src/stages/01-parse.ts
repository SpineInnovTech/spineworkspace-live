export function parseRawPayload(payload: any) {
  console.log('[Normalizer Stage 1] Parsing raw payload payload');
  return typeof payload === 'string' ? JSON.parse(payload) : payload;
}
