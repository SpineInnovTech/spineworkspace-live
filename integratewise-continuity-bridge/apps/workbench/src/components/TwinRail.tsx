import React from 'react';
import ProposalCard from './ProposalCard.js';

export default function TwinRail({ proposals, onApprove, onReject }: any) {
  return (
    <div style={{ padding: '16px', background: 'rgba(0,0,0,0.1)' }}>
      <h3>Proactive AI Proposer</h3>
      {proposals.map((p: any) => (
        <ProposalCard 
          key={p.id} 
          proposal={p} 
          onApprove={() => onApprove(p.id)} 
          onReject={() => onReject(p.id)} 
        />
      ))}
    </div>
  );
}
