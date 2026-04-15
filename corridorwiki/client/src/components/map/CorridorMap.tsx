import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import type { LatLngBoundsExpression } from 'leaflet';
import type { Corridor, CorridorSummary, CorridorRoute, ShippingServiceRoute } from '../../api/types';
import { getCorridorSummary, getCorridorRoute, getCorridorReports, getShippingServices } from '../../api/corridors';
import type { CorridorReport } from '../../api/types';
import { CorridorPolyline } from './CorridorPolyline';
import { WaypointMarker } from './WaypointMarker';
import { MaritimeRoute } from './MaritimeRoute';
import { useVesselLayer, VesselMapElements } from './VesselLayer';
import { VesselFilterBar } from './VesselFilterBar';
import { VesselDetailPanel } from './VesselDetailPanel';
import { MapLegend } from './MapLegend';
import { FitBounds } from './FitBounds';
import { CorridorDetailPanel } from './CorridorDetailPanel';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface CorridorMapProps {
  corridors: Corridor[];
  initialCorridor?: string | null;
}

interface CorridorMapData {
  route: CorridorRoute;
  summary: CorridorSummary;
}

export function CorridorMap({ corridors, initialCorridor }: CorridorMapProps) {
  const [mapData, setMapData] = useState<Map<string, CorridorMapData>>(new Map());
  const [loading, setLoading] = useState(true);
  const [selectedCode, setSelectedCode] = useState<string | null>(
    initialCorridor || null,
  );
  const [reports, setReports] = useState<CorridorReport[]>([]);
  const [maritimeServices, setMaritimeServices] = useState<ShippingServiceRoute[]>([]);
  const [showMaritime, setShowMaritime] = useState(false);

  // Vessel layer hook
  const vesselLayer = useVesselLayer(showMaritime);

  // Fetch routes & summaries for all corridors + maritime services
  useEffect(() => {
    if (corridors.length === 0) return;

    setLoading(true);
    Promise.all([
      // Corridor data
      Promise.all(
        corridors.map(async (c) => {
          try {
            const [route, summary] = await Promise.all([
              getCorridorRoute(c.code),
              getCorridorSummary(c.code),
            ]);
            return { code: c.code, route, summary };
          } catch {
            return null;
          }
        }),
      ),
      // Maritime services
      getShippingServices().catch(() => []),
    ]).then(([corridorResults, services]) => {
      const data = new Map<string, CorridorMapData>();
      for (const r of corridorResults) {
        if (r && r.route && r.summary) {
          data.set(r.code, { route: r.route, summary: r.summary });
        }
      }
      setMapData(data);
      setMaritimeServices(services);
      setLoading(false);
    });
  }, [corridors]);

  // Fetch reports when a corridor is selected
  useEffect(() => {
    if (!selectedCode) {
      setReports([]);
      return;
    }
    getCorridorReports(selectedCode).then(setReports).catch(() => setReports([]));
  }, [selectedCode]);

  // Calculate bounds from all corridor waypoints
  const bounds = useMemo<LatLngBoundsExpression | null>(() => {
    const allCoords: [number, number][] = [];

    for (const [, data] of mapData) {
      for (const f of data.route.geojson.features) {
        if (f.geometry.type === 'Point') {
          const coords = f.geometry.coordinates as number[];
          allCoords.push([coords[1], coords[0]]);
        }
      }
    }

    if (allCoords.length < 2) return null;

    const lats = allCoords.map((c) => c[0]);
    const lons = allCoords.map((c) => c[1]);

    return [
      [Math.min(...lats), Math.min(...lons)],
      [Math.max(...lats), Math.max(...lons)],
    ];
  }, [mapData]);

  // Waypoint markers from GeoJSON Point features
  const waypointFeatures = useMemo(() => {
    const features: Array<{
      code: string;
      position: [number, number];
      name: string;
      isBorder: boolean;
      countryCode: string;
    }> = [];

    for (const [code, data] of mapData) {
      for (const f of data.route.geojson.features) {
        if (f.geometry.type === 'Point') {
          const coords = f.geometry.coordinates as number[];
          features.push({
            code,
            position: [coords[1], coords[0]],
            name: (f.properties.name as string) || '',
            isBorder: (f.properties.isBorder as boolean) || false,
            countryCode: (f.properties.country as string) || '',
          });
        }
      }
    }
    return features;
  }, [mapData]);

  const selectedData = selectedCode ? mapData.get(selectedCode) : null;

  if (loading) {
    return <LoadingSpinner text="Chargement des corridors..." />;
  }

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={[5.0, 20.0]}
        zoom={4}
        className="w-full h-full"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Auto-fit to all corridors */}
        <FitBounds bounds={bounds} />

        {/* Maritime routes (dashed blue lines) */}
        {showMaritime &&
          maritimeServices.map((svc) => (
            <MaritimeRoute key={svc.id} service={svc} />
          ))}

        {/* Land corridor polylines (solid colored lines) */}
        {Array.from(mapData.entries()).map(([code, data]) => (
          <CorridorPolyline
            key={code}
            route={data.route}
            summary={data.summary}
            isSelected={selectedCode === code}
            onClick={() => setSelectedCode(code)}
          />
        ))}

        {/* Waypoint markers */}
        {waypointFeatures.map((wp, i) => (
          <WaypointMarker
            key={`wp-${i}`}
            position={wp.position}
            name={wp.name}
            isBorder={wp.isBorder}
            countryCode={wp.countryCode}
          />
        ))}

        {/* Vessel AIS markers + track (inside MapContainer) */}
        {showMaritime && (
          <VesselMapElements
            vessels={vesselLayer.vessels}
            selectedMmsi={vesselLayer.selectedMmsi}
            selectedVessel={vesselLayer.selectedVessel}
            track={vesselLayer.track}
            onSelectVessel={vesselLayer.selectVessel}
          />
        )}
      </MapContainer>

      {/* Legend */}
      <MapLegend showMaritime={showMaritime} />

      {/* Layer toggle */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <button
          onClick={() => setShowMaritime((v) => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium shadow-lg border transition-colors ${
            showMaritime
              ? 'bg-blue-600 text-white border-blue-700'
              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
        >
          {'\u{1F6A2}'} Maritime
        </button>
      </div>

      {/* Vessel filter bar (outside MapContainer, over the map) */}
      {showMaritime && (
        <VesselFilterBar
          zone={vesselLayer.zone}
          search={vesselLayer.search}
          vesselCount={vesselLayer.vessels.length}
          onZoneChange={vesselLayer.setZone}
          onSearchChange={vesselLayer.setSearch}
        />
      )}

      {/* Vessel loading indicator */}
      {showMaritime && vesselLayer.loading && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[1000] bg-emerald-500 text-white text-xs px-3 py-1 rounded-full shadow-lg animate-pulse">
          Chargement navires...
        </div>
      )}

      {/* Vessel detail panel */}
      {vesselLayer.selectedVessel && (
        <VesselDetailPanel
          vessel={vesselLayer.selectedVessel}
          track={vesselLayer.track}
          onClose={vesselLayer.closeDetail}
          onTrackHours={vesselLayer.setTrackHours}
          trackHours={vesselLayer.trackHours}
        />
      )}

      {/* Corridor detail panel */}
      {selectedData && !vesselLayer.selectedVessel && (
        <CorridorDetailPanel
          summary={selectedData.summary}
          reports={reports}
          onClose={() => setSelectedCode(null)}
        />
      )}
    </div>
  );
}
