'use client';
import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Map tiles: OpenStreetMap — free, no API key required.
// Override with NEXT_PUBLIC_MAP_TILE_URL if you ever switch tile providers.
const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ||
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#EF4444',
  high: '#F97316',
  medium: '#EAB308',
  low: '#22C55E',
  resolved: '#22C55E',
};

interface Issue {
  id: string;
  lat: number;
  lng: number;
  severity: string;
  category: string;
  status: string;
  priorityScore: number;
}

interface LeafletMapProps {
  issues: Issue[];
  onIssueSelect: (issue: Issue | null) => void;
}

function MapBoundsFitter({ issues }: { issues: Issue[] }) {
  const map = useMap();

  useEffect(() => {
    if (issues.length === 0) return;
    const bounds = L.latLngBounds(issues.map(issue => [issue.lat, issue.lng]));
    if (bounds.isValid()) {
      map.flyToBounds(bounds, { padding: [50, 50], maxZoom: 16, duration: 1.5 });
    }
  }, [issues, map]);

  return null;
}

export default function LeafletMap({ issues, onIssueSelect }: LeafletMapProps) {
  const color = (issue: Issue) =>
    issue.status === 'resolved' ? SEVERITY_COLORS.resolved : (SEVERITY_COLORS[issue.severity] || '#3B82F6');

  return (
    <MapContainer
      center={[26.2389, 73.0243]}
      zoom={13}
      style={{ width: '100%', height: '100%' }}
    >
      <TileLayer
        url={TILE_URL}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxNativeZoom={19}
        maxZoom={19}
        keepBuffer={4}
        updateWhenZooming={false}
        updateWhenIdle={true}
      />
      <MapBoundsFitter issues={issues} />
      {issues.map(issue => (
        <CircleMarker
          key={issue.id}
          center={[issue.lat, issue.lng]}
          radius={issue.status === 'resolved' ? 6 : 8 + (issue.priorityScore || 0) / 20}
          fillColor={color(issue)}
          color={color(issue)}
          weight={2}
          opacity={0.9}
          fillOpacity={issue.status === 'resolved' ? 0.5 : 0.75}
          className="breathing-marker"
          eventHandlers={{ 
            click: () => onIssueSelect(issue),
            mouseover: (e) => {
              e.target.openPopup();
            },
            mouseout: (e) => {
              e.target.closePopup();
            }
          }}
        >
          <Popup>
            <div style={{ fontFamily: 'var(--font-manrope), sans-serif', minWidth: 160 }}>
              <p style={{ fontWeight: 700, marginBottom: 4, textTransform: 'capitalize' }}>
                {(issue.category || 'Issue').replace('_', ' ')}
              </p>
              <p style={{ fontSize: 12, color: '#666', marginBottom: 6 }}>Severity: {issue.severity}</p>
              <p style={{ fontSize: 12, color: '#666' }}>Priority: {issue.priorityScore}</p>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
