import { COLOR_MAP } from '../../utils/colors';

interface StatusDotProps {
  color: string;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
}

const SIZES = { sm: 'w-2 h-2', md: 'w-3 h-3', lg: 'w-4 h-4' };

export function StatusDot({ color, size = 'md', pulse = false }: StatusDotProps) {
  return (
    <span
      className={`inline-block rounded-full ${SIZES[size]} ${pulse ? 'animate-pulse' : ''}`}
      style={{ backgroundColor: COLOR_MAP[color] || COLOR_MAP.gray }}
    />
  );
}
