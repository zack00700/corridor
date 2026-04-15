import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      {/* Mobile sidebar — outside the flex container so it never affects layout */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex h-screen overflow-hidden">
        {/* Desktop sidebar (static, in flex flow) */}
        <aside className="hidden lg:flex w-56 bg-slate-900 text-white flex-col shrink-0">
          <DesktopSidebarContent />
        </aside>

        {/* Main content */}
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <Header onMenuToggle={() => setSidebarOpen((o) => !o)} />
          <main className="flex-1 overflow-hidden bg-gray-50 relative">
            <div className="absolute inset-0 overflow-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </>
  );
}

function DesktopSidebarContent() {
  return (
    <>
      <div className="px-4 py-5 border-b border-slate-700">
        <h1 className="text-lg font-bold tracking-tight">
          <span className="text-emerald-400">Corridor</span>Wiki
        </h1>
        <p className="text-[11px] text-slate-400 mt-0.5">
          Intelligence fret africain
        </p>
      </div>
      <nav className="flex-1 px-2 py-4 space-y-1">
        {[
          { to: '/', label: 'Tableau de bord', icon: '\u{1F4CA}' },
          { to: '/map', label: 'Carte corridors', icon: '\u{1F5FA}' },
          { to: '/wiki', label: 'Wiki documents', icon: '\u{1F4D1}' },
        ].map((item) => (
          <a
            key={item.to}
            href={item.to}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </a>
        ))}
      </nav>
      <div className="px-4 py-3 border-t border-slate-700 text-[10px] text-slate-500">
        CorridorWiki v0.3
      </div>
    </>
  );
}
