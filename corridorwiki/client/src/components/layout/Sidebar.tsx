import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: '\u{1F4CA}' },
  { to: '/map', label: 'Carte corridors', icon: '\u{1F5FA}' },
  { to: '/wiki', label: 'Wiki documents', icon: '\u{1F4D1}' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Mobile-only sidebar (slide-in overlay).
 * Desktop sidebar is rendered directly in AppShell (static in flex flow).
 * This component is rendered OUTSIDE the flex container to never affect layout.
 */
export function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <div className="lg:hidden">
      {/* Overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}

      {/* Slide-in panel */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50
          w-56 bg-slate-900 text-white flex flex-col
          transform transition-transform duration-200 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="px-4 py-5 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold tracking-tight">
              <span className="text-emerald-400">Corridor</span>Wiki
            </h1>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Intelligence fret africain
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg"
          >
            {'\u2715'}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-2 py-4 space-y-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-3 border-t border-slate-700 text-[10px] text-slate-500">
          CorridorWiki v0.3
        </div>
      </div>
    </div>
  );
}
