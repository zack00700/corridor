import { CircleMarker, Tooltip } from 'react-leaflet';

interface WaypointMarkerProps {
  position: [number, number]; // [lat, lon]
  name: string;
  isBorder: boolean;
  countryCode: string;
}

export function WaypointMarker({
  position,
  name,
  isBorder,
  countryCode,
}: WaypointMarkerProps) {
  return (
    <CircleMarker
      center={position}
      radius={isBorder ? 7 : 5}
      pathOptions={{
        color: isBorder ? '#dc2626' : '#3b82f6',
        fillColor: isBorder ? '#fecaca' : '#dbeafe',
        fillOpacity: 0.9,
        weight: 2,
      }}
    >
      <Tooltip direction="top" offset={[0, -8]}>
        <div className="text-xs">
          <p className="font-semibold">{name}</p>
          <p className="text-gray-500">
            {countryCode}
            {isBorder ? ' - Frontiere' : ''}
          </p>
        </div>
      </Tooltip>
    </CircleMarker>
  );
}
