import { MapPin, Clock } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';

export default function IssueCard({ issue, isSelected, onClick, onUpvote }) {
  return (
    <Card 
      className="mb-4"
      style={{ cursor: 'pointer', border: isSelected ? '1px solid var(--accent-primary)' : '' }}
      onClick={onClick}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.125rem' }}>{issue.title}</h3>
        <Badge type={issue.status === 'Resolved' ? 'success' : 'warning'}>
          {issue.status}
        </Badge>
      </div>
      
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
        {issue.description}
      </p>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
        <div style={{ display: 'flex', gap: '1rem', color: 'var(--text-secondary)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><MapPin size={14} /> {issue.category}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Clock size={14} /> {new Date(issue.timestamp).toLocaleDateString()}</span>
        </div>
        
        <button 
          className="btn btn-secondary" 
          style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem' }}
          onClick={(e) => { e.stopPropagation(); onUpvote(issue.id); }}
        >
          ▲ Verify ({issue.votes || 0})
        </button>
      </div>
    </Card>
  );
}
