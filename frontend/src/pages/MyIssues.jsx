import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { subscribeToIssues } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import IssueCard from '../components/dashboard/IssueCard';
import { ClipboardList, PlusCircle } from 'lucide-react';

export default function MyIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const unsubscribe = subscribeToIssues((allIssues) => {
      // Filter issues to only show those reported by the current user
      const userIssues = allIssues.filter(issue => issue.reporterId === user.uid);
      setIssues(userIssues);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="container page-wrapper" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: '3px solid var(--border-light)', borderTopColor: 'var(--accent-primary)', animation: 'spin 1s linear infinite' }}></div>
      </div>
    );
  }

  return (
    <div className="container page-wrapper">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="text-gradient" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ClipboardList size={32} />
            My Reported Issues
          </h1>
          <p className="text-secondary">Track the progress of problems you've reported</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/report')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <PlusCircle size={18} /> New Report
        </button>
      </div>

      {issues.length === 0 ? (
        <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', borderRadius: 'var(--radius-lg)' }}>
          <ClipboardList size={64} style={{ color: 'var(--text-secondary)', margin: '0 auto 1rem', opacity: 0.5 }} />
          <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>No issues reported yet</h2>
          <p className="text-secondary" style={{ marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem' }}>
            You haven't reported any community issues. Be a hero and report problems you see in your neighborhood!
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/report')}>
            Report Your First Issue
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {issues.map(issue => (
            <IssueCard 
              key={issue.id} 
              issue={issue} 
              onUpvote={() => {}} // User shouldn't necessarily need to upvote their own from here, but we pass dummy or implement
            />
          ))}
        </div>
      )}
    </div>
  );
}
