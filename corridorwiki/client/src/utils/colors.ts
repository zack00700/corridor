/** Map congestion color names to CSS/hex values */
export const COLOR_MAP: Record<string, string> = {
  green: '#22c55e',
  orange: '#f97316',
  red: '#ef4444',
  gray: '#9ca3af',
};

/** Tailwind-friendly background classes */
export const BG_CLASS: Record<string, string> = {
  green: 'bg-green-500',
  orange: 'bg-orange-500',
  red: 'bg-red-500',
  gray: 'bg-gray-400',
};

/** Tailwind-friendly text classes */
export const TEXT_CLASS: Record<string, string> = {
  green: 'text-green-600',
  orange: 'text-orange-600',
  red: 'text-red-600',
  gray: 'text-gray-500',
};

/** Human-readable color label (FR) */
export const COLOR_LABEL: Record<string, string> = {
  green: 'Fluide',
  orange: 'Ralenti',
  red: 'Congestion',
  gray: 'Pas de donnees',
};

/** Report type label (FR) */
export const REPORT_TYPE_LABEL: Record<string, string> = {
  CHECKPOINT: 'Checkpoint',
  BORDER: 'Frontiere',
  ROAD: 'Route',
  PORT_EXIT: 'Sortie port',
  SECURITY: 'Securite',
};

/** Report type emoji */
export const REPORT_TYPE_ICON: Record<string, string> = {
  CHECKPOINT: '\u{1F4CD}',  // pin
  BORDER: '\u{1F6C3}',      // customs
  ROAD: '\u{1F6E3}',        // road
  PORT_EXIT: '\u{26F4}',    // ferry
  SECURITY: '\u{26A0}',     // warning
};
