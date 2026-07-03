import { parseRawPayload } from './stages/01-parse.js';
import { detectTraits } from './stages/02-trait-detect.js';
import { resolveEntityType } from './stages/03-resolve-type.js';
import { resolveEntityIdentity } from './stages/04-resolve-entity.js';
import { linkRelationships } from './stages/05-link-rels.js';
import { enrichMetadata } from './stages/06-enrich-map.js';
import { validateCanonical } from './stages/07-validate.js';
import { emitCanonical } from './stages/08-emit-canonical.js';

export class Normalizer {
  static async normalize(payload: any): Promise<any> {
    console.log('[Normalizer] Initiating 8-stage normalization pipeline');
    const p1 = parseRawPayload(payload);
    const p2 = detectTraits(p1);
    const p3 = resolveEntityType(p2);
    const p4 = resolveEntityIdentity(p3);
    const p5 = linkRelationships(p4);
    const p6 = enrichMetadata(p5);
    const p7 = validateCanonical(p6);
    return emitCanonical(p7);
  }
}
