import { Marker, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { useMemo } from 'react';
import type { VesselPosition } from '../../api/types';
import { getCarrierColor, getNavStatusLabel } from '../../utils/carriers';

interface VesselMarkerProps {
  vessel: VesselPosition;
  isSelected: boolean;
  onClick: () => void;
}

/** Build a small circular DivIcon matching the carrier color. */
function vesselIcon(color: string, isSelected: boolean): L.DivIcon {
  const size = isSelected ? 14 : 8;
  const border = isSelected
    ? '2.5px solid #ffffff'
    : `1px solid ${color}`;
  const opacity = isSelected ? 1 : 0.85;

  return L.divIcon({
    className: '', // disable default leaflet-div-icon white box
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:50%;
      background:${color};
      opacity:${opacity};
      border:${border};
      box-sizing:border-box;
    "></div>`,
  });
}

/**
 * Single vessel marker on the map.
 * Uses Marker + DivIcon (instead of CircleMarker) so it works inside
 * MarkerClusterGroup, which requires L.Marker instances.
 */
export function VesselMarker({ vessel, isSelected, onClick }: VesselMarkerProps) {
  const color = getCarrierColor(vessel.carrier);

  const icon = useMemo(
    () => vesselIcon(color, isSelected),
    [color, isSelected],
  );

  // Time since last position
  const age = Date.now() - new Date(vessel.receivedAt).getTime();
  const ageMin = Math.round(age / 60000);
  const ageLabel =
    ageMin < 60
      ? `${ageMin} min`
      : `${Math.round(ageMin / 60)}h`;

  return (
    <Marker
      position={[vessel.lat, vessel.lon]}
      icon={icon}
      eventHandlers={{ click: onClick }}
    >
      <Tooltip direction="top" offset={[0, -8]}>
        <div className="text-xs min-w-[140px]">
          <p className="font-bold text-sm">
            {vessel.name || `MMSI ${vessel.mmsi}`}
          </p>
          {vessel.carrier && (
            <p style={{ color }} className="font-semibold">
              {vessel.carrier}
              {vessel.serviceName ? ` - ${vessel.serviceName}` : ''}
            </p>
          )}
          <div className="mt-1 text-gray-600 space-y-0.5">
            <p>{getNavStatusLabel(vessel.navStatus)}</p>
            {vessel.speed !== null && vessel.speed > 0 && (
              <p>{vessel.speed.toFixed(1)} kn | {vessel.course?.toFixed(0) || '-'}&deg;</p>
            )}
            {vessel.destination && <p>Dest: {vessel.destination}</p>}
            <p className="text-gray-400">MAJ: il y a {ageLabel}</p>
          </div>
        </div>
      </Tooltip>
    </Marker>
  );
}
