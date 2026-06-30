import { Loader, PlusCircle } from 'lucide-react';

export default function ImageUpload({ preview, isAnalyzing, onImageUpload }) {
  return (
    <div className="input-group">
      <label>1. Upload Photo for AI Analysis</label>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
        Our system uses Google Gemini to automatically categorize the issue and draft a report.
      </p>
      
      {!preview ? (
        <label className="glass-panel" style={{ padding: '3rem', textAlign: 'center', borderStyle: 'dashed', cursor: 'pointer', transition: 'border-color 0.2s', display: 'block' }}>
          <input type="file" accept="image/*" capture="environment" onChange={onImageUpload} style={{ display: 'none' }} />
          <PlusCircle size={48} style={{ color: 'var(--accent-primary)', marginBottom: '1rem', opacity: 0.8, margin: '0 auto' }} />
          <p>Click to upload image</p>
        </label>
      ) : (
        <div style={{ position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', height: '300px' }}>
          <img src={preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {isAnalyzing && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(15,23,42,0.8)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
              <Loader size={32} className="text-gradient" style={{ animation: 'spin 1s linear infinite' }} />
              <p style={{ fontWeight: '500' }}>Gemini is analyzing the image...</p>
            </div>
          )}
        </div>
      )}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
