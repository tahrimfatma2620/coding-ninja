import { useState } from 'react';
import { Search, MapPin, Clock } from 'lucide-react';
import { getIssueByTrackingId } from '../lib/firebase';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

export default function TrackIssue() {
  const [trackingId, setTrackingId] = useState('');
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;

    setIsLoading(true);
    setError('');
    setIssue(null);

    try {
      const foundIssue = await getIssueByTrackingId(trackingId.trim().toUpperCase());
      if (foundIssue) {
        setIssue(foundIssue);
      } else {
        setError('No report found with this Tracking ID.');
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred while fetching the report.');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusStep = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved': return 3;
      case 'in progress': return 2;
      default: return 1; // Open
    }
  };

  const step = getStatusStep(issue?.status);

  return (
    <div className="container page-wrapper" style={{ maxWidth: '600px' }}>
      <h1 className="text-gradient mb-6 text-center">Track Your Report</h1>
      
      <Card className="mb-6">
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Enter Tracking ID (e.g. CH-A1B2)" 
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? 'Searching...' : <><Search size={18} /> Track</>}
          </button>
        </form>
        {error && <p className="text-danger mt-4" style={{ color: 'var(--accent-danger)' }}>{error}</p>}
      </Card>

      {issue && (
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
            <div>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Report #{issue.trackingId}</span>
              <h2 style={{ margin: '0.5rem 0' }}>{issue.title}</h2>
            </div>
            <Badge type={issue.status === 'Resolved' ? 'success' : 'warning'}>{issue.status}</Badge>
          </div>

          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>{issue.description}</p>

          <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', color: 'var(--text-secondary)', fontSize: '0.875rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={16} /> {issue.category}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16} /> Reported on {new Date(issue.timestamp).toLocaleDateString()}</span>
            {issue.assignee && (
               <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent-primary)' }}>
                 <strong style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>Assigned To: {issue.assignee}</strong>
               </span>
            )}
          </div>

          {issue.proofUrl && (
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Resolution Proof</h3>
              <img src={issue.proofUrl} alt="Resolution Proof" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }} />
            </div>
          )}

          <div style={{ padding: '1.5rem', background: 'var(--bg-base)', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Progress</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '12px', left: '10%', right: '10%', height: '2px', background: 'var(--border-light)', zIndex: 0 }}></div>
              <div style={{ position: 'absolute', top: '12px', left: '10%', width: step >= 2 ? (step === 3 ? '80%' : '40%') : '0', height: '2px', background: 'var(--accent-primary)', zIndex: 0, transition: 'width 0.3s' }}></div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, width: '33%' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: step >= 1 ? 'var(--accent-primary)' : 'var(--bg-surface)', border: '2px solid var(--bg-base)', marginBottom: '0.5rem' }}></div>
                <span style={{ fontSize: '0.75rem', color: step >= 1 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>Open</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, width: '33%' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: step >= 2 ? 'var(--accent-primary)' : 'var(--bg-surface)', border: '2px solid var(--bg-base)', marginBottom: '0.5rem' }}></div>
                <span style={{ fontSize: '0.75rem', color: step >= 2 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>In Progress</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, width: '33%' }}>
                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: step === 3 ? 'var(--accent-success)' : 'var(--bg-surface)', border: '2px solid var(--bg-base)', marginBottom: '0.5rem' }}></div>
                <span style={{ fontSize: '0.75rem', color: step === 3 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>Resolved</span>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
