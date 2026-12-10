import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Workouts() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: unknown[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => {
        if (active) setItems(Array.isArray(data.suggestions) ? data.suggestions as Record<string, unknown>[] : []);
      })
      .catch(() => {
        if (active) setError('Unable to load workout suggestions. Please try again.');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      emptyText="No workout suggestions found."
      items={items}
      error={error}
      renderItem={(suggestion) => (
        <><strong>{String(suggestion.title ?? 'Workout')}</strong>
          {suggestion.reason ? ` - ${String(suggestion.reason)}` : ''}
        </>
      )}
    />
  );
}
