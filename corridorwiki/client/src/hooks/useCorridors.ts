import { useState, useEffect } from 'react';
import { getCorridors } from '../api/corridors';
import type { Corridor } from '../api/types';

export function useCorridors() {
  const [corridors, setCorridors] = useState<Corridor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCorridors()
      .then(setCorridors)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return { corridors, loading, error };
}
