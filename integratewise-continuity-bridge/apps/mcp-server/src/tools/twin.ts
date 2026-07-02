import { verifyConfidenceScore } from '../governance.js';

export async function proposeTwinAction(action: string, confidence: number, tenantId: string) {
  const gov = verifyConfidenceScore(confidence);
  return { action, confidence, decision: gov.decision, status: 'submitted' };
}
