import { useState, useEffect } from 'react';
import { useCorridors } from '../hooks/useCorridors';
import { getCorridorSummary } from '../api/corridors';
import type { CorridorSummary } from '../api/types';
import { StatsCards } from '../components/dashboard/StatsCards';
import { CorridorList } from '../components/dashboard/CorridorList';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';

export function HomePage() {
  const { corridors, loading: loadingCorridors, error } = useCorridors();
  const [summaries, setSummaries] = useState<CorridorSummary[]>([]);
  const [loadingSummaries, setLoadingSummaries] = useState(false);

  useEffect(() => {
    if (corridors.length === 0) return;

    setLoadingSummaries(true);
    Promise.all(
      corridors.map((c) =>
        getCorridorSummary(c.code).catch(() => null),
      ),
    ).then((results) => {
      setSummaries(
        results.filter((r): r is CorridorSummary => r !== null),
      );
      setLoadingSummaries(false);
    });
  }, [corridors]);

  const loading = loadingCorridors || loadingSummaries;

  if (loading) return <LoadingSpinner text="Chargement du tableau de bord..." />;
  if (error) return <div className="p-6"><ErrorMessage message={error} /></div>;

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-sm text-gray-500">
          Vue d'ensemble des corridors de fret - Afrique de l'Ouest
        </p>
      </div>

      {/* Stats */}
      <StatsCards summaries={summaries} />

      {/* Corridor list */}
      <CorridorList summaries={summaries} />
    </div>
  );
}
