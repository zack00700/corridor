import { useSearchParams } from 'react-router-dom';
import { useCorridors } from '../hooks/useCorridors';
import { WikiBrowser } from '../components/wiki/WikiBrowser';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorMessage } from '../components/common/ErrorMessage';

export function WikiPage() {
  const [searchParams] = useSearchParams();
  const corridorCode = searchParams.get('corridor');
  const { corridors, loading, error } = useCorridors();

  if (loading) return <LoadingSpinner text="Chargement..." />;
  if (error) return <div className="p-6"><ErrorMessage message={error} /></div>;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">Wiki Documents</h1>
        <p className="text-sm text-gray-500">
          Fiches pratiques par corridor et marchandise : documents requis, couts,
          delais, conseils terrain
        </p>
      </div>

      <WikiBrowser corridors={corridors} initialCorridorCode={corridorCode} />
    </div>
  );
}
