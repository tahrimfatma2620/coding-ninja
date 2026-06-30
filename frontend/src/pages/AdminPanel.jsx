import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { subscribeToIssues, updateIssue, clearAllIssues } from '../lib/firebase';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { ShieldAlert, Save, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminPanel() {
  const { user, isAdmin, loading } = useAuth();
  const [issues, setIssues] = useState([]);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (isAdmin) {
      const unsubscribe = subscribeToIssues(setIssues);
      return () => unsubscribe();
    }
  }, [isAdmin]);

  if (loading) return <div className="container page-wrapper text-center">Loading...</div>;
  if (!isAdmin) return <Navigate to="/" />;

  // Group issues by category
  const categories = [...new Set(issues.map(i => i.category))];

  return (
    <div className="container page-wrapper">
      <div style={{ textAlign: 'center', marginBottom: '3rem', position: 'relative' }}>
        <h1 className="text-gradient"><ShieldAlert style={{ display: 'inline', verticalAlign: 'text-bottom' }} /> Government Admin Portal</h1>
        <p className="text-secondary">Manage civic issues, assign personnel, and upload resolution proof.</p>
      </div>

      {categories.length === 0 && <p className="text-center text-secondary">No issues reported yet.</p>}

      {categories.map(category => (
        <div key={category} className="mb-8">
          <h2 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
            {category} <Badge type="info">{issues.filter(i => i.category === category).length}</Badge>
          </h2>
          
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))' }}>
            {issues.filter(i => i.category === category).map(issue => (
              <AdminIssueCard 
                key={issue.id} 
                issue={issue} 
                isUpdating={updatingId === issue.id}
                onUpdate={async (updates, proofFile) => {
                  setUpdatingId(issue.id);
                  try {
                    let proofUrl = issue.proofUrl || null;
                    if (proofFile) {
                      proofUrl = await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result);
                        reader.onerror = reject;
                        reader.readAsDataURL(proofFile);
                      });
                    }
                    
                    const finalUpdates = { ...updates };
                    if (proofUrl) {
                      finalUpdates.proofUrl = proofUrl;
                    }
                    
                    await updateIssue(issue.id, finalUpdates);
                  } catch (e) {
                    console.error("Update error:", e);
                    alert('Update failed: ' + (e.message || 'Unknown error'));
                  } finally {
                    setUpdatingId(null);
                  }
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminIssueCard({ issue, isUpdating, onUpdate }) {
  const [status, setStatus] = useState(issue.status || 'Open');
  const [assignee, setAssignee] = useState(issue.assignee || '');
  const [proofFile, setProofFile] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status === 'Resolved' && !issue.proofUrl && !proofFile) {
      alert('Proof of resolution (Photo or Video) is required to mark an issue as Resolved.');
      return;
    }
    onUpdate({ status, assignee }, proofFile);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card style={{ height: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <strong>{issue.title}</strong>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {issue.trackingId}</span>
        </div>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>{issue.description}</p>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Assign To</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. PWD Dept Team A"
              value={assignee} 
              onChange={e => setAssignee(e.target.value)} 
              style={{ padding: '0.5rem', fontSize: '0.875rem' }}
            />
          </div>
          
          <div>
            <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Status</label>
            <select 
              className="form-control" 
              value={status} 
              onChange={e => setStatus(e.target.value)}
              style={{ padding: '0.5rem', fontSize: '0.875rem', backgroundColor: 'var(--bg-surface-solid)' }}
            >
              <option value="Open">Open</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {status === 'Resolved' && !issue.proofUrl && (
            <div>
              <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.25rem' }}>Resolution Proof (Photo/Video)</label>
              <label className="btn btn-secondary" style={{ width: '100%', fontSize: '0.875rem', padding: '0.5rem' }}>
                <input type="file" style={{ display: 'none' }} accept="image/*,video/*" capture="environment" onChange={e => setProofFile(e.target.files[0])} />
                <ImageIcon size={16} /> {proofFile ? proofFile.name : 'Upload Proof'}
              </label>
            </div>
          )}

          {issue.proofUrl && (
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ImageIcon size={14} /> Proof Uploaded
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ padding: '0.5rem', fontSize: '0.875rem', marginTop: '0.5rem' }} disabled={isUpdating}>
            {isUpdating ? 'Saving...' : <><Save size={16} /> Save Changes</>}
          </button>
        </form>
      </Card>
    </motion.div>
  );
}
