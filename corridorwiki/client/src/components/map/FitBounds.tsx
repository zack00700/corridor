import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import type { LatLngBoundsExpression } from 'leaflet';

interface FitBoundsProps {
  bounds: LatLngBoundsExpression | null;
}

/**
 * Auto-fits the map to given bounds when they change.
 * Uses ResizeObserver + invalidateSize to handle container resize.
 */
export function FitBounds({ bounds }: FitBoundsProps) {
  const map = useMap();
  const fitted = useRef(false);

  // Watch container for resize and fix tile rendering
  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);

    // Also force invalidateSize on multiple intervals to catch late layout
    const timers = [100, 300, 600, 1000].map((ms) =>
      setTimeout(() => map.invalidateSize(), ms),
    );

    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [map]);

  useEffect(() => {
    if (bounds && !fitted.current) {
      const timer = setTimeout(() => {
        map.invalidateSize();
        map.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
        fitted.current = true;
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [map, bounds]);

  return null;
}
