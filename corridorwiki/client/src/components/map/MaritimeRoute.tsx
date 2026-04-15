import { Marker, Polyline, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import type { ShippingServiceRoute } from '../../api/types';

interface MaritimeRouteProps {
  service: ShippingServiceRoute;
}

// Trade lane color palette (blue tones for maritime)
const LANE_COLORS: Record<string, string> = {
  'Asia→WAF': '#3b82f6',      // blue
  'Europe→WAF': '#6366f1',    // indigo
  'Cabotage WAF': '#06b6d4',  // cyan
  'Asia→EAF': '#8b5cf6',      // violet
  'Europe→EAF': '#6366f1',    // indigo
  'Cabotage EAF': '#14b8a6',  // teal
  'Asia→SAF': '#3b82f6',      // blue
  'Europe→SAF': '#6366f1',    // indigo
  'Europe→NAF': '#a855f7',    // purple
  'Mediterranean→NAF': '#d946ef', // fuchsia
  'WAF→Americas': '#f59e0b',  // amber
  'Asia→Multi': '#3b82f6',    // blue
  'Cabotage Multi': '#14b8a6', // teal
  'Cabotage NAF': '#06b6d4',  // cyan
  'Europe→Multi': '#6366f1',  // indigo
};

// Create diamond icon for maritime ports
function createDiamondIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="width:10px;height:10px;background:${color};transform:rotate(45deg);border:1.5px solid white;box-shadow:0 0 2px rgba(0,0,0,0.3);"></div>`,
    iconSize: [10, 10],
    iconAnchor: [5, 5],
  });
}

export function MaritimeRoute({ service }: MaritimeRouteProps) {
  // Filter ports with resolved coordinates (for diamond markers)
  const resolvedPorts = service.ports.filter(
    (p) => p.resolved && p.lat !== null && p.lon !== null,
  );

  // Use routePoints for the polyline (coastal navigation waypoints)
  // Falls back to port-to-port if routePoints is empty
  const routePositions: [number, number][] =
    service.routePoints && service.routePoints.length >= 2
      ? service.routePoints
      : resolvedPorts.map((p) => [p.lat!, p.lon!] as [number, number]);

  if (routePositions.length < 2) return null;

  const color = LANE_COLORS[service.tradeLane] || '#3b82f6';

  return (
    <>
      {/* Dashed polyline following coastal navigation waypoints */}
      <Polyline
        positions={routePositions}
        pathOptions={{
          color,
          weight: 2,
          opacity: 0.5,
          dashArray: '8, 6',
        }}
      >
        <Tooltip sticky>
          <div className="text-xs">
            <p className="font-semibold">{service.carrier} - {service.serviceName}</p>
            <p className="text-gray-500">
              {service.tradeLane} | {service.frequency} | {service.capacityTeu?.toLocaleString()} TEU
            </p>
          </div>
        </Tooltip>
      </Polyline>

      {/* Diamond-shaped port markers (only at actual ports, not nav waypoints) */}
      {resolvedPorts.map((port, i) => (
        <Marker
          key={`maritime-${service.id}-${i}`}
          position={[port.lat!, port.lon!]}
          icon={createDiamondIcon(color)}
        >
          <Tooltip direction="top" offset={[0, -5]}>
            <span className="text-[10px]">{port.name}</span>
          </Tooltip>
        </Marker>
      ))}
    </>
  );
}
