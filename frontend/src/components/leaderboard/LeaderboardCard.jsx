import Card from '../ui/Card';
import Badge from '../ui/Badge';

export default function LeaderboardCard({ rank, name, level, points }) {
  return (
    <Card className="mb-4" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ 
          width: '40px', height: '40px', borderRadius: '50%', 
          background: 'var(--accent-primary)', display: 'flex', 
          alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' 
        }}>
          #{rank}
        </div>
        <div>
          <h3 style={{ margin: 0 }}>{name}</h3>
          <Badge type="success" className="mt-1">Level {level}</Badge>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <strong style={{ fontSize: '1.25rem', color: 'var(--accent-primary)' }}>{points}</strong>
        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Hero Points</span>
      </div>
    </Card>
  );
}
