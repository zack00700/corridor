import { useSearchParams } from 'react-router-dom';
import { useCorridors } from '../hooks/useCorridors';
import { CorridorMap } from '../components/map/CorridorMap';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';

export function MapPage() {
  const [searchParams] = useSearchParams();
  const initialCorridor = searchParams.get('corridor');
  const { corridors, loading, error } = useCorridors();

  if (loading) return <LoadingSpinner text="Chargement des corridors..." />;
  if (error) return <div className="p-6"><ErrorMessage message={error} /></div>;

  // The map needs absolute fill within the overflow container
  return (
    <div className="absolute inset-0">
      <CorridorMap corridors={corridors} initialCorridor={initialCorridor} />
    </div>
  );
}
