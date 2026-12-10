import { CapabilityCard } from './CapabilityCard.js';
export default function Leaderboard() {
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      endpoint="/api/leaderboard"
      dataKey="leaderboard"
      emptyText="No leaderboard rankings found."
      renderItem={(entry) => (
        <><strong>{String(entry.teamName ?? 'Team')}</strong> - {String(entry.totalPoints ?? 0)} points (Rank {String(entry.rank ?? '-')})</>
      )}
    />
  );
}
