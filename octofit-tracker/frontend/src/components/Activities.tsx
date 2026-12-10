import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

export default function Activities() {
  const [items, setItems] = useState<Record<string, unknown>[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getJson<{ activities: unknown[] }>('/api/activities')
      .then((data) => {
        if (active) setItems(Array.isArray(data.activities) ? data.activities as Record<string, unknown>[] : []);
      })
      .catch(() => {
        if (active) setError('Unable to load activities. Please try again.');
      });
    return () => { active = false; };
  }, []);

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      emptyText="No activities found."
      items={items}
      error={error}
      renderItem={(activity) => (
        <><strong>{String(activity.type ?? 'Activity')}</strong> - {String(activity.minutes ?? 0)} minutes, {String(activity.points ?? 0)} points</>
      )}
    />
  );
}
