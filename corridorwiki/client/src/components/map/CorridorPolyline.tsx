import { Polyline, Tooltip } from 'react-leaflet';
import type { CorridorSummary, CorridorRoute } from '../../api/types';
import { COLOR_MAP } from '../../utils/colors';

interface CorridorPolylineProps {
  route: CorridorRoute;
  summary: CorridorSummary | null;
  isSelected: boolean;
  onClick: () => void;
}

export function CorridorPolyline({
  route,
  summary,
  isSelected,
  onClick,
}: CorridorPolylineProps) {
  // Build a map of segment colors from summary
  // Note: GeoJSON uses " → " (Unicode arrow) while summary uses " -> "
  const segmentColorMap = new Map<string, string>();
  if (summary) {
    for (const seg of summary.segments) {
      // Store both variants for robust matching
      segmentColorMap.set(`${seg.segmentFrom} -> ${seg.segmentTo}`, seg.color);
      segmentColorMap.set(`${seg.segmentFrom} \u2192 ${seg.segmentTo}`, seg.color);
    }
  }

  return (
    <>
      {route.geojson.features
        .filter((f) => f.geometry.type === 'LineString')
        .map((feature, idx) => {
          const name = (feature.properties.name as string) || `segment-${idx}`;
          const color = segmentColorMap.get(name) || 'gray';
          const hexColor = COLOR_MAP[color] || COLOR_MAP.gray;

          // Convert GeoJSON coordinates [lon, lat] to Leaflet [lat, lon]
          const positions = (
            feature.geometry.coordinates as number[][]
          ).map((c) => [c[1], c[0]] as [number, number]);

          return (
            <Polyline
              key={`${route.corridorCode}-line-${idx}`}
              positions={positions}
              pathOptions={{
                color: hexColor,
                weight: isSelected ? 6 : 4,
                opacity: isSelected ? 1 : 0.7,
              }}
              eventHandlers={{ click: onClick }}
            >
              <Tooltip sticky>
                <span className="text-xs font-semibold">{name}</span>
              </Tooltip>
            </Polyline>
          );
        })}
    </>
  );
}
