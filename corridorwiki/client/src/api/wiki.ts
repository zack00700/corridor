import { apiFetch } from './client';
import type { WikiEntry } from './types';

export function getWikiByCorridorCode(
  code: string,
  commodity?: string,
): Promise<WikiEntry[]> {
  const params = commodity ? `?commodity=${encodeURIComponent(commodity)}` : '';
  return apiFetch<WikiEntry[]>(`/api/wiki/corridor/${code}${params}`);
}

export function getAllWikiEntries(): Promise<WikiEntry[]> {
  return apiFetch<WikiEntry[]>('/api/wiki');
}
