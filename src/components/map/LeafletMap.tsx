'use client';
import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Map tiles: OpenStreetMap — free, no API key required.
// Override with NEXT_PUBLIC_MAP_TILE_URL if you ever switch tile providers.
const TILE_URL =
  process.env.NEXT_PUBLIC_MAP_TILE_URL ||
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#DC2626',
  high: '#EA580C',
  medium: '#D97706',
  low: '#2F9E6E',
  resolved: '#1B6B4A',
};

// Simple stroke glyphs (24x24) shown inside each pin, per category
const CATEGORY_ICONS: Record<string, string> = {
  pothole: '<path d="M12 4 2.5 20h19L12 4z"/><path d="M12 10v4M12 17.5v.5"/>',
  water_leakage: '<path d="M12 3c3 4 6 7.2 6 10.2A6 6 0 0 1 6 13.2C6 10.2 9 7 12 3z"/>',
  traffic_hazard: '<path d="M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5z"/><path d="M12 8v5M12 16.5v.5"/>',
  streetlight: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9c-.7.5-1 1.3-1 2.1h-5c0-.8-.3-1.6-1-2.1A6 6 0 0 1 12 3z"/>',
  sidewalk: '<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7"/>',
  garbage_waste: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
  drainage: '<path d="M2 8c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.6 5 0M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.6 5 0"/>',
  road_damage: '<path d="M9.5 3h5l1 5h-7l1-5zM7.5 12h9M5 21h14M8.5 12 6.5 21M15.5 12l2 9"/>',
  public_infrastructure: '<path d="M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M15 10h3a1 1 0 0 1 1 1v10M3 21h18M8.5 8h2M8.5 12h2M8.5 16h2"/>',
  other: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/>',
};
const RESOLVED_ICON = '<path d="m5 12.5 4.5 4.5L19 7.5"/>';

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

function pinIcon(issue: Issue) {
  const resolved = issue.status === 'resolved';
  const color = resolved ? SEVERITY_COLORS.resolved : (SEVERITY_COLORS[issue.severity] || '#12263A');
  const glyph = resolved ? RESOLVED_ICON : (CATEGORY_ICONS[issue.category] || CATEGORY_ICONS.other);
  // Higher priority = slightly bigger pin
  const w = Math.round(34 + Math.min(issue.priorityScore || 0, 100) / 10);
  const h = Math.round(w * 1.22);
  const pulse = !resolved && (issue.severity === 'critical' || issue.severity === 'high');

  return L.divIcon({
    className: 'map-pin-wrap',
    iconSize: [w, h],
    iconAnchor: [w / 2, h],
    popupAnchor: [0, -h + 8],
    html: `
      <div class="map-pin${resolved ? ' is-resolved' : ''}">
        ${pulse ? `<span class="map-pin-pulse" style="background:${color}"></span>` : ''}
        <svg class="map-pin-body" width="${w}" height="${h}" viewBox="0 0 38 46">
          <path d="M19 44S5 30.5 5 18a14 14 0 1 1 28 0c0 12.5-14 26-14 26z"
            fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
        </svg>
        <span class="map-pin-glyph">
          <svg width="${Math.round(w * 0.44)}" height="${Math.round(w * 0.44)}" viewBox="0 0 24 24"
            fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            ${glyph}
          </svg>
        </span>
      </div>`,
  });
}

export default function LeafletMap({ issues, onIssueSelect }: LeafletMapProps) {
  const icons = useMemo(() => new Map(issues.map(i => [i.id, pinIcon(i)])), [issues]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <MapContainer
        center={[26.2389, 73.0243]}
        zoom={13}
        style={{ width: '100%', height: '100%', fontFamily: 'var(--font-manrope), sans-serif' }}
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
        {issues.map(issue => {
          const resolved = issue.status === 'resolved';
          const color = resolved ? SEVERITY_COLORS.resolved : (SEVERITY_COLORS[issue.severity] || '#12263A');
          return (
            <Marker
              key={issue.id}
              position={[issue.lat, issue.lng]}
              icon={icons.get(issue.id)}
              eventHandlers={{
                click: () => onIssueSelect(issue),
                mouseover: (e) => e.target.openPopup(),
                mouseout: (e) => e.target.closePopup(),
              }}
            >
              <Popup closeButton={false}>
                <div style={{ fontFamily: 'var(--font-manrope), sans-serif', minWidth: 180 }}>
                  <p style={{ fontWeight: 800, fontSize: 14, color: '#12263A', marginBottom: 7, textTransform: 'capitalize' }}>
                    {(issue.category || 'Issue').replace(/_/g, ' ')}
                  </p>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
                    <span style={{ background: color + '1A', color, fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, textTransform: 'capitalize' }}>
                      {resolved ? 'Resolved' : issue.severity}
                    </span>
                    <span style={{ background: '#F3EFE7', color: '#5B6B7A', fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 999, textTransform: 'capitalize' }}>
                      {(issue.status || '').replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, color: '#5B6B7A', marginBottom: 5 }}>
                    <span>Priority score</span>
                    <strong style={{ color: '#12263A' }}>{issue.priorityScore ?? '—'}</strong>
                  </div>
                  <div style={{ height: 6, borderRadius: 999, background: '#EFEAE0', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: Math.min(issue.priorityScore || 0, 100) + '%', background: color, borderRadius: 999 }} />
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Legend */}
      <div style={{
        position: 'absolute', left: 14, bottom: 14, zIndex: 1000,
        background: 'rgba(255,255,255,0.94)', backdropFilter: 'blur(8px)',
        border: '1px solid #E7E2D9', borderRadius: 12, padding: '10px 13px',
        boxShadow: '0 8px 24px rgba(18,38,58,0.12)',
        fontFamily: 'var(--font-manrope), sans-serif',
      }}>
        <p style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.08em', color: '#5B6B7A', marginBottom: 7 }}>SEVERITY</p>
        {(['critical', 'high', 'medium', 'low', 'resolved'] as const).map(level => (
          <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', background: SEVERITY_COLORS[level], border: '1.5px solid #fff', boxShadow: '0 1px 3px rgba(18,38,58,0.3)', flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#12263A', textTransform: 'capitalize' }}>{level}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
