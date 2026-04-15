import { Polyline, CircleMarker, Tooltip } from 'react-leaflet';
import type { VesselTrack } from '../../api/types';

interface VesselTrackLineProps {
  track: VesselTrack;
  color: string;
}

/**
 * Renders a vessel's historical track as a polyline.
 * Uses real GPS positions so the line naturally follows maritime routes
 * (never crosses land).
 */
export function VesselTrackLine({ track, color }: VesselTrackLineProps) {
  if (track.track.length < 2) return null;

  const positions = track.track.map(
    (p) => [p.lat, p.lon] as [number, number],
  );

  return (
    <>
      {/* Track polyline */}
      <Polyline
        positions={positions}
        pathOptions={{
          color,
          weight: 3,
          opacity: 0.7,
          dashArray: '4, 4',
        }}
      />

      {/* Start point (oldest) */}
      <CircleMarker
        center={positions[0]}
        radius={4}
        pathOptions={{
          color: '#6b7280',
          fillColor: '#9ca3af',
          fillOpacity: 1,
          weight: 1,
        }}
      >
        <Tooltip direction="top" offset={[0, -6]}>
          <span className="text-[10px]">
            Debut du trace ({track.hours}h) - {new Date(track.track[0].receivedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </Tooltip>
      </CircleMarker>

      {/* End point (latest = current position) */}
      <CircleMarker
        center={positions[positions.length - 1]}
        radius={5}
        pathOptions={{
          color,
          fillColor: color,
          fillOpacity: 1,
          weight: 2,
        }}
      >
        <Tooltip direction="top" offset={[0, -6]}>
          <span className="text-[10px]">
            Position actuelle - {new Date(track.track[track.track.length - 1].receivedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </Tooltip>
      </CircleMarker>
    </>
  );
}
