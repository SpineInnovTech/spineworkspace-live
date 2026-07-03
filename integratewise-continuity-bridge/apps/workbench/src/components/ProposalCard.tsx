import React from 'react';

export default function ProposalCard({ proposal, onApprove, onReject }: any) {
  return (
    <div className="glass-panel" style={{ padding: '16px', margin: '8px 0' }}>
      <h4>{proposal.action}</h4>
      <p>Reasoning: {proposal.reasoning}</p>
      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
        <button onClick={onApprove}>Approve</button>
        <button onClick={onReject}>Reject</button>
      </div>
    </div>
  );
}
