import { useState, useEffect, useCallback, useRef } from 'react';
import type { VesselPosition, VesselTrack } from '../../api/types';
import { getVessels, getVesselTrack } from '../../api/corridors';
import { getCarrierColor } from '../../utils/carriers';
import { VesselMarker } from './VesselMarker';
import { VesselTrackLine } from './VesselTrackLine';
import MarkerClusterGroup from './MarkerClusterGroup';

/**
 * Custom hook for vessel layer state management.
 * Returns state + handlers for use in CorridorMap.
 */
export function useVesselLayer(visible: boolean) {
  const [vessels, setVessels] = useState<VesselPosition[]>([]);
  const [selectedMmsi, setSelectedMmsi] = useState<number | null>(null);
  const [track, setTrack] = useState<VesselTrack | null>(null);
  const [trackHours, setTrackHours] = useState(24);
  const [zone, setZone] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const refreshTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // Debounce search
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Fetch vessels
  const fetchVessels = useCallback(async () => {
    if (!visible) return;
    setLoading(true);
    try {
      const data = await getVessels({
        zone: zone || undefined,
        search: debouncedSearch || undefined,
        limit: 20000,
      });
      setVessels(data);
    } catch {
      console.error('Failed to fetch vessels');
    } finally {
      setLoading(false);
    }
  }, [visible, zone, debouncedSearch]);

  // Initial fetch + auto-refresh every 60s
  useEffect(() => {
    if (!visible) {
      setVessels([]);
      setSelectedMmsi(null);
      setTrack(null);
      return;
    }
    fetchVessels();
    refreshTimer.current = setInterval(fetchVessels, 60_000);
    return () => {
      if (refreshTimer.current) clearInterval(refreshTimer.current);
    };
  }, [fetchVessels, visible]);

  // Fetch track when vessel selected or hours change
  useEffect(() => {
    if (selectedMmsi === null) {
      setTrack(null);
      return;
    }
    getVesselTrack(selectedMmsi, trackHours)
      .then(setTrack)
      .catch(() => setTrack(null));
  }, [selectedMmsi, trackHours]);

  const selectVessel = useCallback((mmsi: number) => {
    setSelectedMmsi((prev) => (prev === mmsi ? null : mmsi));
  }, []);

  const selectedVessel = vessels.find((v) => v.mmsi === selectedMmsi) || null;

  return {
    vessels,
    selectedMmsi,
    selectedVessel,
    track,
    trackHours,
    zone,
    search,
    loading,
    selectVessel,
    setTrackHours,
    setZone,
    setSearch,
    closeDetail: () => setSelectedMmsi(null),
  };
}

/**
 * Leaflet map elements for vessels (markers + track).
 * Must be rendered inside <MapContainer>.
 */
export function VesselMapElements({
  vessels,
  selectedMmsi,
  selectedVessel,
  track,
  onSelectVessel,
}: {
  vessels: VesselPosition[];
  selectedMmsi: number | null;
  selectedVessel: VesselPosition | null;
  track: VesselTrack | null;
  onSelectVessel: (mmsi: number) => void;
}) {
  return (
    <>
      {/* Track line (below markers) */}
      {track && selectedVessel && (
        <VesselTrackLine
          track={track}
          color={getCarrierColor(selectedVessel.carrier)}
        />
      )}

      {/* Vessel markers – clustered for performance */}
      <MarkerClusterGroup
        maxClusterRadius={60}
        spiderfyOnMaxZoom={true}
        chunkedLoading={true}
        zoomToBoundsOnClick={true}
        showCoverageOnHover={false}
      >
        {vessels.map((v) => (
          <VesselMarker
            key={v.mmsi}
            vessel={v}
            isSelected={selectedMmsi === v.mmsi}
            onClick={() => onSelectVessel(v.mmsi)}
          />
        ))}
      </MarkerClusterGroup>
    </>
  );
}
