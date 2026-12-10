import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Teams() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ teams: unknown[] }>('/api/teams')
      .then((data) => {
        if (active) setItems(Array.isArray(data.teams) ? data.teams as Record<string, unknown>[] : []);
      })
      .catch(() => {
        if (active) setError('Unable to load teams. Please try again.');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      emptyText="No teams found."
      items={items}
      error={error}
      renderItem={(team) => (
        <><strong>{String(team.name ?? 'Team')}</strong>
          {Array.isArray(team.members) ? ` - ${team.members.length} members` : ''}
        </>
      )}
    />
  );
}
