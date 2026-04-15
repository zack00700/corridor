import { useState, useEffect } from 'react';
import { getCorridorSummary, getCorridorRoute, getCorridorReports } from '../api/corridors';
import type { CorridorSummary, CorridorRoute, CorridorReport } from '../api/types';

export function useCorridorDetail(code: string | null) {
  const [summary, setSummary] = useState<CorridorSummary | null>(null);
  const [route, setRoute] = useState<CorridorRoute | null>(null);
  const [reports, setReports] = useState<CorridorReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setSummary(null);
      setRoute(null);
      setReports([]);
      return;
    }

    setLoading(true);
    setError(null);

    Promise.all([
      getCorridorSummary(code),
      getCorridorRoute(code),
      getCorridorReports(code),
    ])
      .then(([s, r, reps]) => {
        setSummary(s);
        setRoute(r);
        setReports(reps);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [code]);

  return { summary, route, reports, loading, error };
}
