import { useState, useEffect } from 'react';
import { BarChart2, TrendingUp, AlertTriangle, CheckCircle, BrainCircuit } from 'lucide-react';
import { motion } from 'framer-motion';
import { subscribeToIssues } from '../lib/firebase';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';

export default function Insights() {
  const [issues, setIssues] = useState([]);
  const [insights, setInsights] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToIssues((data) => {
      setIssues(data);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchInsights = async () => {
      if (issues.length === 0) return;
      
      setIsLoading(true);
      try {
        const response = await fetch('http://localhost:5000/api/insights', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ issues })
        });
        const data = await response.json();
        setInsights(data);
      } catch (error) {
        console.error('Error fetching insights:', error);
      } finally {
        setIsLoading(false);
      }
    };

    if (issues.length > 0 && !insights) {
      fetchInsights();
    }
  }, [issues, insights]);

  const resolvedCount = issues.filter(i => i.status === 'Resolved').length;
  const activeCount = issues.length - resolvedCount;

  return (
    <div className="container page-wrapper">
      <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Badge type="info" className="mb-2"><BrainCircuit size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} /> AI Powered</Badge>
        </motion.div>
        <h1 className="text-gradient">Community Impact & Insights</h1>
        <p className="text-secondary">Predictive analysis based on hyperlocal reports.</p>
      </div>

      {/* Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <Card style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '2.5rem', margin: '0 0 0.5rem 0', color: 'var(--accent-primary)' }}>{issues.length}</h3>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <BarChart2 size={16} /> Total Reports
            </span>
          </Card>
        </motion.div>
        
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
          <Card style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '2.5rem', margin: '0 0 0.5rem 0', color: 'var(--accent-warning)' }}>{activeCount}</h3>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <AlertTriangle size={16} /> Active Issues
            </span>
          </Card>
        </motion.div>
        
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
          <Card style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '2.5rem', margin: '0 0 0.5rem 0', color: 'var(--accent-success)' }}>{resolvedCount}</h3>
            <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <CheckCircle size={16} /> Resolved
            </span>
          </Card>
        </motion.div>
      </div>

      {/* AI Predictive Insights */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
        <Card style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))' }}></div>
          
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp className="text-gradient" /> Predictive Analysis
          </h2>

          {isLoading ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Gemini is analyzing community data...
            </div>
          ) : insights ? (
            <div className="insights-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div>
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Community Health</h4>
                <p style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>{insights.overallHealth}</p>
                
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Primary Concern</h4>
                <Badge type="warning">{insights.primaryConcern}</Badge>
              </div>
              
              <div>
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Forecast Prediction</h4>
                <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>{insights.prediction}</p>
                
                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Recommended Action</h4>
                <p style={{ color: 'var(--accent-primary)', fontWeight: '500' }}>{insights.recommendation}</p>
              </div>
            </div>
          ) : (
            <p className="text-secondary">Not enough data to generate insights.</p>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
