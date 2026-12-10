import { CapabilityCard } from './CapabilityCard.js';
export default function Teams() {
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      dataKey="teams"
      emptyText="No teams found."
      renderItem={(team) => (
        <><strong>{String(team.name ?? 'Team')}</strong>
          {Array.isArray(team.members) ? ` - ${team.members.length} members` : ''}
        </>
      )}
    />
  );
}
