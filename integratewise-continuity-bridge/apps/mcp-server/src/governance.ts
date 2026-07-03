export function verifyConfidenceScore(confidence: number): { decision: 'auto_approved' | 'hitl_required' } {
  console.log('[MCP Governance] Evaluating score for tool call');
  if (confidence >= 0.85) return { decision: 'auto_approved' };
  return { decision: 'hitl_required' };
}
