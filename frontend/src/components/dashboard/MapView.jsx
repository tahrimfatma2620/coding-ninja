import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

const getMarkerIcon = (severity) => {
  let color = '#3b82f6'; // Low (Blue)
  if (severity?.toLowerCase() === 'high') color = '#ef4444'; // High (Red)
  if (severity?.toLowerCase() === 'medium') color = '#f59e0b'; // Medium (Orange)
  if (severity?.toLowerCase() === 'resolved') color = '#10b981'; // Resolved (Green)
  
  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div style="background-color: ${color}; width: 100%; height: 100%; border-radius: 50%; border: 3px solid white; box-shadow: 0 3px 6px rgba(0,0,0,0.4);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
};

function MapRecenter({ selectedIssue }) {
  const map = useMap();
  useEffect(() => {
    if (selectedIssue && selectedIssue.location && selectedIssue.location.lat) {
      map.flyTo([selectedIssue.location.lat, selectedIssue.location.lng], 16, { animate: true, duration: 1.5 });
    }
  }, [selectedIssue, map]);
  return null;
}

export default function MapView({ issues, onSelectIssue, selectedIssue }) {
  const navigate = useNavigate();
  // Default to a central location (e.g., Delhi, or San Francisco as per mock data)
  // Let's use San Francisco (37.7749, -122.4194) as our mock data uses it.
  const center = [37.7749, -122.4194];

  return (
    <div style={{ height: '100%', width: '100%', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
      <MapContainer 
        center={center} 
        zoom={13} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {issues.map(issue => (
          issue.location && issue.location.lat && issue.location.lng && (
            <Marker 
              key={issue.id} 
              position={[issue.location.lat, issue.location.lng]}
              icon={getMarkerIcon(issue.status === 'Resolved' ? 'resolved' : issue.severity)}
              eventHandlers={{
                click: () => {
                  if (onSelectIssue) onSelectIssue(issue);
                },
              }}
            >
              <Popup>
                <div style={{ textAlign: 'center', minWidth: '150px' }}>
                  <h4 style={{ margin: '0 0 5px 0', fontSize: '1rem', color: 'var(--text-primary)' }}>
                    {issue.title}
                  </h4>
                  <p style={{ margin: '0 0 10px 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {issue.category} • {issue.status}
                  </p>
                  <button 
                    onClick={() => navigate('/track')} 
                    style={{ background: 'var(--accent-primary)', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', width: '100%' }}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          )
        ))}
        <MapRecenter selectedIssue={selectedIssue} />
      </MapContainer>
    </div>
  );
}
