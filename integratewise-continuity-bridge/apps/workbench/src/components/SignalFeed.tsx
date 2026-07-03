import React from 'react';

export default function SignalFeed({ signals }: any) {
  return (
    <div className="glass-panel" style={{ padding: '16px' }}>
      <h3>Real-time Signal Alerts</h3>
      <ul>
        {signals.map((s: any) => (
          <li key={s.id}>{s.text} ({s.type})</li>
        ))}
      </ul>
    </div>
  );
}
