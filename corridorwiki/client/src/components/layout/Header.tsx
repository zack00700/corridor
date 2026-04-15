import { useHealth } from '../../hooks/useHealth';
import { StatusDot } from '../common/StatusDot';

interface HeaderProps {
  onMenuToggle: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const { health } = useHealth();

  return (
    <header className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 shrink-0">
      {/* Hamburger menu (mobile) */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden text-gray-500 hover:text-gray-800 p-1"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <StatusDot
            color={health?.ais?.connected ? 'green' : 'gray'}
            size="sm"
            pulse={health?.ais?.connected}
          />
          <span>
            AIS {health?.ais?.connected ? 'connecte' : 'deconnecte'}
          </span>
        </div>
        {health?.ais?.totalPositions != null && health.ais.totalPositions > 0 && (
          <span className="text-gray-400 hidden sm:inline">
            {health.ais.totalPositions.toLocaleString()} positions
          </span>
        )}
      </div>
    </header>
  );
}
