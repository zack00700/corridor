import { useState, useEffect } from 'react';
import { getWikiByCorridorCode } from '../api/wiki';
import type { WikiEntry } from '../api/types';

export function useWiki(corridorCode: string | null) {
  const [entries, setEntries] = useState<WikiEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!corridorCode) {
      setEntries([]);
      return;
    }

    setLoading(true);
    setError(null);

    getWikiByCorridorCode(corridorCode)
      .then(setEntries)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [corridorCode]);

  return { entries, loading, error };
}
