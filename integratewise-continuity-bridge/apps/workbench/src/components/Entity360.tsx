import React from 'react';

export default function Entity360({ entity }: { entity: any }) {
  if (!entity) return <div>No active entity focus</div>;
  return (
    <div className="glass-panel" style={{ padding: '20px' }}>
      <h3>Entity360: {entity.name}</h3>
      <p>Source: {entity.source} ID: {entity.id}</p>
      <pre>{JSON.stringify(entity.data, null, 2)}</pre>
    </div>
  );
}
