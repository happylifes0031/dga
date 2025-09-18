import React from 'react';

export const ClientList = ({ clients }) => {
  if (!clients || clients.length === 0) return null;

  return (
    <div style={{ marginTop: 10, color: 'var(--muted)' }}>
      <strong>Cliënten:</strong>{' '}
      {clients.map((c, i) => (
        <span key={c.id}>
          #{c.id} {c.name}
          {i < clients.length - 1 ? ' · ' : ''}
        </span>
      ))}
    </div>
  );
}; 