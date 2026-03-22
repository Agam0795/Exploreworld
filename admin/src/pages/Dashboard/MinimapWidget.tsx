import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import { useTouristStore } from '@/store/touristStore';
import { MapPin } from 'lucide-react';

const TYPE_COLORS = {
  tourist: '#3B82F6',
  premium: '#F59E0B',
  guide: '#10B981',
};

export default function MinimapWidget() {
  const markers = useTouristStore(s => s.markers);
  const tickMovement = useTouristStore(s => s.tickMovement);

  useEffect(() => {
    const interval = setInterval(tickMovement, 3000);
    return () => clearInterval(interval);
  }, [tickMovement]);

  return (
    <div className="card" style={{ padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontWeight: 600, marginBottom: 2 }}>Live Tourist Map</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
            {markers.length} active travelers worldwide
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {Object.entries(TYPE_COLORS).map(([type, color]) => (
            <div key={type} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
              <span style={{ textTransform: 'capitalize' }}>{type}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ height: 320, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--color-border)' }}>
        <MapContainer
          center={[20, 0]}
          zoom={2}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
          scrollWheelZoom={false}
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution=""
          />
          {markers.map(m => (
            <Circle
              key={m.id}
              center={[m.lat, m.lng]}
              radius={80000}
              pathOptions={{
                color: TYPE_COLORS[m.userType],
                fillColor: TYPE_COLORS[m.userType],
                fillOpacity: 0.6,
                weight: 1,
              }}
            >
              <Popup>
                <div style={{ fontSize: '0.8125rem' }}>
                  <strong>{m.city}, {m.country}</strong><br />
                  Type: {m.userType}<br />
                  App: v{m.appVersion}
                </div>
              </Popup>
            </Circle>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
