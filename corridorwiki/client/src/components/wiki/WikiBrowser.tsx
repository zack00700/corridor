import { useState, useMemo } from 'react';
import type { Corridor } from '../../api/types';
import { useWiki } from '../../hooks/useWiki';
import { WikiCard } from './WikiCard';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorMessage } from '../common/ErrorMessage';

interface WikiBrowserProps {
  corridors: Corridor[];
  initialCorridorCode?: string | null;
}

export function WikiBrowser({ corridors, initialCorridorCode }: WikiBrowserProps) {
  const [selectedCode, setSelectedCode] = useState<string>(
    initialCorridorCode || corridors[0]?.code || '',
  );
  const [search, setSearch] = useState('');
  const { entries, loading, error } = useWiki(selectedCode || null);

  const filteredEntries = useMemo(() => {
    if (!search.trim()) return entries;
    const lower = search.toLowerCase();
    return entries.filter(
      (e) =>
        e.commodity_name.toLowerCase().includes(lower) ||
        e.commodity_hs_code.includes(lower),
    );
  }, [entries, search]);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Corridor selector */}
        <select
          value={selectedCode}
          onChange={(e) => {
            setSelectedCode(e.target.value);
            setSearch('');
          }}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
        >
          <option value="">Selectionner un corridor</option>
          {corridors.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} - {c.name}
            </option>
          ))}
        </select>

        {/* Search */}
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Rechercher une marchandise (ex: cacao, vehicules...)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 py-2 pl-9 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
          />
          <span className="absolute left-3 top-2.5 text-gray-400 text-sm">
            {'\u{1F50D}'}
          </span>
        </div>
      </div>

      {/* Results */}
      {loading && <LoadingSpinner text="Chargement des fiches..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && filteredEntries.length === 0 && selectedCode && (
        <div className="text-center text-gray-400 py-12">
          <p className="text-4xl mb-2">{'\u{1F4D1}'}</p>
          <p className="text-sm">
            {search
              ? 'Aucune marchandise ne correspond a votre recherche.'
              : 'Aucune fiche wiki pour ce corridor.'}
          </p>
        </div>
      )}

      {!loading && !error && !selectedCode && (
        <div className="text-center text-gray-400 py-12">
          <p className="text-4xl mb-2">{'\u{1F449}'}</p>
          <p className="text-sm">
            Selectionnez un corridor pour voir les fiches documents.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {filteredEntries.map((entry) => (
          <WikiCard key={entry.id} entry={entry} />
        ))}
      </div>
    </div>
  );
}
