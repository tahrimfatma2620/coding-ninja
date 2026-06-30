import { useState, useEffect } from 'react';
import { subscribeToIssues, upvoteIssue } from '../lib/firebase';
import IssueCard from '../components/dashboard/IssueCard';
import MapView from '../components/dashboard/MapView';

export default function Dashboard() {
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToIssues(setIssues);
    return () => unsubscribe();
  }, []);

  // Keep selectedIssue synced with real-time updates
  useEffect(() => {
    if (selectedIssue) {
      const freshData = issues.find(i => i.id === selectedIssue.id);
      if (freshData && JSON.stringify(freshData) !== JSON.stringify(selectedIssue)) {
        setSelectedIssue(freshData);
      } else if (!freshData) {
        setSelectedIssue(null); // Deselect if deleted
      }
    }
  }, [issues, selectedIssue]);

  const handleUpvote = async (id) => {
    await upvoteIssue(id);
  };

  return (
    <div className="container page-wrapper dashboard-layout">
      {/* Sidebar: List of Issues */}
      <div className="glass-panel dashboard-sidebar">
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-light)' }}>
          <h2 className="text-gradient">Local Feed</h2>
          <p className="text-secondary" style={{ fontSize: '0.875rem' }}>Active community reports by category</p>
        </div>
        
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {issues.length === 0 ? (
            <p className="text-center text-secondary mt-4">No issues reported yet. Be the first!</p>
          ) : (
            [...new Set(issues.map(i => i.category))].map(category => (
              <div key={category}>
                <h3 style={{ 
                  fontSize: '1.1rem', 
                  color: 'var(--text-primary)', 
                  borderBottom: '1px solid var(--border-light)', 
                  paddingBottom: '0.5rem', 
                  marginBottom: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  {category}
                  <span className="badge badge-info">{issues.filter(i => i.category === category).length}</span>
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {issues.filter(i => i.category === category).map(issue => (
                    <IssueCard 
                      key={issue.id} 
                      issue={issue}
                      isSelected={selectedIssue?.id === issue.id}
                      onClick={() => setSelectedIssue(issue)}
                      onUpvote={handleUpvote}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Area: Map and Images */}
      <div className="glass-panel dashboard-main" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
        <div style={{ height: selectedIssue ? '50%' : '100%', transition: 'height 0.3s ease', position: 'relative' }}>
          <MapView issues={issues} onSelectIssue={setSelectedIssue} selectedIssue={selectedIssue} />
        </div>
        
        {selectedIssue && (
          <div style={{ height: '50%', padding: '1rem', borderTop: '1px solid var(--border-light)', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem', color: 'var(--text-primary)' }}>Issue Media</h3>
            <div style={{ display: 'flex', gap: '1rem', height: 'calc(100% - 2.5rem)', minHeight: '200px' }}>
              
              {/* Reported Image */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-surface-solid)', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
                <div style={{ padding: '0.5rem', background: 'var(--bg-highlight)', textAlign: 'center', fontSize: '0.875rem', fontWeight: 'bold' }}>Reported Problem</div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}>
                  {selectedIssue.imageUrl ? (
                    <img src={selectedIssue.imageUrl} alt="Problem" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : (
                    <span style={{ color: 'var(--text-secondary)' }}>No Image Provided</span>
                  )}
                </div>
              </div>

              {/* Resolved Image */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-surface-solid)', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
                <div style={{ padding: '0.5rem', background: 'var(--bg-highlight)', textAlign: 'center', fontSize: '0.875rem', fontWeight: 'bold' }}>Resolution</div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0.5rem' }}>
                  {selectedIssue.status === 'Resolved' && selectedIssue.proofUrl ? (
                    <img src={selectedIssue.proofUrl} alt="Resolution" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  ) : selectedIssue.status === 'Resolved' ? (
                    <span style={{ color: 'var(--accent-success)', fontWeight: 'bold', fontSize: '1.25rem' }}>Resolved (No Photo)</span>
                  ) : (
                    <span style={{ color: 'var(--accent-danger)', fontWeight: 'bold', fontSize: '1.25rem' }}>Not Resolved</span>
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
