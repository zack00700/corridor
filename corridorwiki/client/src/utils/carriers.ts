/**
 * Carrier brand colors — based on official logo colors.
 * Used for vessel markers and service identification on the map.
 */
export const CARRIER_COLORS: Record<string, string> = {
  'MSC': '#002B5C',           // Navy blue (MSC logo)
  'CMA CGM': '#003DA5',      // Royal blue (CMA CGM logo)
  'CMA CGM / Maersk': '#003DA5',
  'Maersk': '#42B0D5',       // Light blue (Maersk blue)
  'PIL': '#D60027',          // Red (PIL logo)
  'PIL / Hapag': '#FF6600',  // Orange (Hapag-Lloyd logo)
  'Hapag-Lloyd': '#FF6600',  // Orange
  'Evergreen': '#00843D',    // Green
  'COSCO': '#003DA5',        // Blue
  'ONE': '#FF00FF',          // Magenta (Ocean Network Express)
  'ZIM': '#FFD700',          // Gold
};

/** Default color for unknown carriers */
export const DEFAULT_CARRIER_COLOR = '#6b7280'; // gray-500

/** Get carrier color by name (partial match) */
export function getCarrierColor(carrier: string | null): string {
  if (!carrier) return DEFAULT_CARRIER_COLOR;

  // Exact match first
  if (CARRIER_COLORS[carrier]) return CARRIER_COLORS[carrier];

  // Partial match
  const upper = carrier.toUpperCase();
  for (const [key, color] of Object.entries(CARRIER_COLORS)) {
    if (upper.includes(key.toUpperCase()) || key.toUpperCase().includes(upper)) {
      return color;
    }
  }

  return DEFAULT_CARRIER_COLOR;
}

/** Carrier label abbreviations for compact display */
export const CARRIER_SHORT: Record<string, string> = {
  'MSC': 'MSC',
  'CMA CGM': 'CMA',
  'CMA CGM / Maersk': 'CMA/MSK',
  'Maersk': 'MSK',
  'PIL': 'PIL',
  'PIL / Hapag': 'PIL/HL',
  'Hapag-Lloyd': 'HL',
};

/** Navigation status labels (FR) */
export const NAV_STATUS_LABEL: Record<string, string> = {
  'under way using engine': 'En route (moteur)',
  'at anchor': 'Au mouillage',
  'moored': 'A quai',
  'not under command': 'Non gouvernable',
  'restricted maneuverability': 'Manoeuvre restreinte',
  'constrained by her draught': 'Contraint par tirant d\'eau',
  'aground': 'Echoue',
  'engaged in fishing': 'En peche',
  'under way sailing': 'A la voile',
};

/** Get readable nav status */
export function getNavStatusLabel(status: string | null): string {
  if (!status) return 'Inconnu';
  return NAV_STATUS_LABEL[status] || status;
}

/** Get nav status color for marker styling */
export function getNavStatusColor(status: string | null): string {
  if (!status) return DEFAULT_CARRIER_COLOR;
  if (status === 'moored') return '#22c55e';      // green — at berth
  if (status === 'at anchor') return '#f59e0b';     // amber — waiting
  if (status.includes('under way')) return '#3b82f6'; // blue — moving
  return DEFAULT_CARRIER_COLOR;
}
