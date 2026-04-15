/**
 * Utilitaires temporels
 */

/** Durée en minutes entre deux dates */
export function durationMinutes(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / 60_000);
}

/** Vérifie si un timestamp est dans les N dernières heures */
export function isWithinHours(date: Date, hours: number): boolean {
  return Date.now() - date.getTime() < hours * 3600_000;
}

/** Formate une durée en heures+minutes lisibles */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h${m.toString().padStart(2, '0')}` : `${h}h`;
}
