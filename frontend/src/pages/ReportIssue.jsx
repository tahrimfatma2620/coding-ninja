import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeCommunityIssue } from '../lib/gemini';
import { submitIssue } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import ImageUpload from '../components/report/ImageUpload';
import IssueForm from '../components/report/IssueForm';
import Card from '../components/ui/Card';

export default function ReportIssue() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingId, setTrackingId] = useState(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState('');
  const [location, setLocation] = useState({ lat: 37.7749, lng: -122.4194 });

  const handleImageUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(selectedFile);

    // Analyze with Gemini
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeCommunityIssue(selectedFile);
      setTitle(analysis.title || '');
      setDescription(analysis.summary || '');
      setCategory(analysis.category || 'Other');
      setSeverity(analysis.severity || 'Medium');
    } catch (error) {
      console.error(error);
      alert('Failed to analyze image. Please check if the backend is running and API key is set.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) {
      alert('Please provide a title and description.');
      return;
    }
    
    if (!file) {
      alert('A photo of the issue is compulsory to submit a report.');
      return;
    }
    
    setIsSubmitting(true);
    try {
      // 1. Convert the image to base64 locally instead of hitting a backend server
      const imageUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // 2. Submit the issue with the imageUrl
      const result = await submitIssue({
        title,
        description,
        category,
        severity,
        location,
        reporterId: user?.uid || 'anonymous',
        imageUrl: imageUrl
      });
      
      setTrackingId(result.trackingId);
    } catch (error) {
      console.error(error);
      alert('Failed to submit report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (trackingId) {
    return (
      <div className="container page-wrapper" style={{ maxWidth: '600px', textAlign: 'center' }}>
        <Card padding="3rem">
          <h2 className="text-gradient mb-4">Issue Reported Successfully!</h2>
          <p className="text-secondary mb-6">Thank you for being a Community Hero. You can track the progress of your report using the ID below.</p>
          
          <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'inline-block' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Your Tracking ID</span>
            <strong style={{ fontSize: '2rem', letterSpacing: '0.1em', color: 'var(--accent-primary)' }}>{trackingId}</strong>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={() => navigate('/')}>Back to Map</button>
            <button className="btn btn-primary" onClick={() => navigate('/track')}>Track Issue</button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container page-wrapper" style={{ maxWidth: '800px' }}>
      <h1 className="text-gradient mb-6">Report an Issue</h1>
      
      <Card padding="2rem">
        <ImageUpload 
          preview={preview} 
          isAnalyzing={isAnalyzing} 
          onImageUpload={handleImageUpload} 
        />

        <IssueForm 
          title={title} setTitle={setTitle}
          description={description} setDescription={setDescription}
          category={category} severity={severity}
          location={location} setLocation={setLocation}
          isSubmitting={isSubmitting} isAnalyzing={isAnalyzing}
          onCancel={() => navigate('/')}
          onSubmit={handleSubmit}
        />
      </Card>
    </div>
  );
}
