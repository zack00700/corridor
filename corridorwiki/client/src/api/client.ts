/**
 * API client — thin wrapper around fetch.
 * In dev, Vite proxy forwards /api to the NestJS backend.
 * In production, same-origin (NestJS serves the static files).
 */
export async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${path}`);
  }
  return res.json();
}
