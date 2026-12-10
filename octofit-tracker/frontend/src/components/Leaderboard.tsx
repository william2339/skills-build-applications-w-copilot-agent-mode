import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Leaderboard() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: unknown[] }>('/api/leaderboard')
      .then((data) => {
        if (active) setItems(Array.isArray(data.leaderboard) ? data.leaderboard as Record<string, unknown>[] : []);
      })
      .catch(() => {
        if (active) setError('Unable to load leaderboard. Please try again.');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      emptyText="No leaderboard rankings found."
      items={items}
      error={error}
      renderItem={(entry) => (
        <><strong>{String(entry.teamName ?? 'Team')}</strong> - {String(entry.totalPoints ?? 0)} points (Rank {String(entry.rank ?? '-')})</>
      )}
    />
  );
}
