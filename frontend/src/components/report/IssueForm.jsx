import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { MapPin, Search as SearchIcon } from 'lucide-react';
import { useState, useEffect } from 'react';

// Custom marker icon for the picker
const pickerIcon = L.divIcon({
  className: 'custom-leaflet-icon',
  html: `<div style="background-color: var(--accent-primary); width: 100%; height: 100%; border-radius: 50%; border: 3px solid white; box-shadow: 0 3px 6px rgba(0,0,0,0.4);"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12]
});

// Component to handle map clicks
function LocationPickerMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });

  return position ? (
    <Marker position={[position.lat, position.lng]} icon={pickerIcon} />
  ) : null;
}

// Component to recenter map when location changes via search/GPS
function MapRecenter({ location }) {
  const map = useMap();
  useEffect(() => {
    if (location) {
      map.flyTo([location.lat, location.lng], 14, { animate: true });
    }
  }, [location, map]);
  return null;
}

export default function IssueForm({ 
  title, setTitle, 
  description, setDescription, 
  category, severity, 
  location, setLocation,
  isSubmitting, isAnalyzing, 
  onCancel, onSubmit 
}) {
  const [locating, setLocating] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocating(false);
      },
      (error) => {
        console.error(error);
        alert("Unable to retrieve your location. Please check your browser permissions.");
        setLocating(false);
      }
    );
  };

  const handleSearchInput = async (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    
    if (val.length >= 3) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=5`);
        const data = await res.json();
        setSuggestions(data || []);
        setShowSuggestions(true);
      } catch (err) {
        console.error("Suggestions error:", err);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (place) => {
    setSearchQuery(place.display_name);
    setLocation({
      lat: parseFloat(place.lat),
      lng: parseFloat(place.lon)
    });
    setShowSuggestions(false);
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
      const data = await res.json();
      
      if (data && data.length > 0) {
        handleSelectSuggestion(data[0]);
      } else {
        alert("Location not found. Please try a different search term.");
      }
    } catch (error) {
      console.error("Search error:", error);
      alert("Failed to search location.");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <div className="input-group">
        <label>Title</label>
        <input 
          type="text" 
          className="form-control" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Large Pothole on Main St" 
          required
        />
      </div>
      
      <div className="report-form-row" style={{ display: 'flex', gap: '1rem' }}>
        <div className="input-group" style={{ flex: 1 }}>
          <label>Category (Auto-detected)</label>
          <input type="text" className="form-control" value={category} readOnly style={{ opacity: 0.7 }} />
        </div>
        <div className="input-group" style={{ flex: 1 }}>
          <label>Severity</label>
          <input type="text" className="form-control" value={severity} readOnly style={{ opacity: 0.7 }} />
        </div>
      </div>
      
      <div className="input-group">
        <label>Description</label>
        <textarea 
          className="form-control" 
          rows={4} 
          value={description} 
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Provide more details..."
          required
        />
      </div>

      <div className="input-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <label style={{ margin: 0 }}>Location (Search or click map)</label>
          <button 
            type="button" 
            onClick={handleUseCurrentLocation}
            style={{ 
              background: 'none', border: 'none', color: 'var(--accent-primary)', 
              fontSize: '0.75rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem' 
            }}
            disabled={locating}
          >
            <MapPin size={14} /> {locating ? 'Locating...' : 'Use Current Location'}
          </button>
        </div>
        
        {/* Search Bar with Autocomplete */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', position: 'relative' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search for an area, city, or landmark..." 
              value={searchQuery}
              onChange={handleSearchInput}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
              style={{ padding: '0.5rem', fontSize: '0.875rem' }}
            />
            {showSuggestions && suggestions.length > 0 && (
              <ul style={{
                position: 'absolute', top: '100%', left: 0, right: 0, 
                background: 'var(--bg-surface-solid)', border: '1px solid var(--border-light)', 
                borderRadius: '0 0 var(--radius-md) var(--radius-md)', padding: 0, margin: 0, 
                listStyle: 'none', maxHeight: '150px', overflowY: 'auto', zIndex: 1000,
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
              }}>
                {suggestions.map((place, idx) => (
                  <li 
                    key={idx} 
                    onClick={() => handleSelectSuggestion(place)}
                    style={{
                      padding: '0.5rem 1rem', fontSize: '0.75rem', color: 'var(--text-primary)',
                      borderBottom: idx < suggestions.length - 1 ? '1px solid var(--border-light)' : 'none',
                      cursor: 'pointer'
                    }}
                    onMouseEnter={(e) => e.target.style.background = 'var(--bg-highlight)'}
                    onMouseLeave={(e) => e.target.style.background = 'transparent'}
                  >
                    {place.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={handleSearch}
            disabled={isSearching}
            style={{ padding: '0.5rem 1rem' }}
          >
            {isSearching ? '...' : <SearchIcon size={16} />}
          </button>
        </div>
        
        <div style={{ height: '200px', width: '100%', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
          <MapContainer 
            center={[location.lat, location.lng]} 
            zoom={13} 
            style={{ height: '100%', width: '100%', zIndex: 0 }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            <LocationPickerMarker position={location} setPosition={setLocation} />
            <MapRecenter location={location} />
          </MapContainer>
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          Selected Coordinates: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={isSubmitting || isAnalyzing}>
          {isSubmitting ? 'Submitting...' : 'Submit Report'}
        </button>
      </div>
    </form>
  );
}
