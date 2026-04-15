import type { CorridorSummary } from '../../api/types';
import { useHealth } from '../../hooks/useHealth';

interface StatsCardsProps {
  summaries: CorridorSummary[];
}

export function StatsCards({ summaries }: StatsCardsProps) {
  const { health } = useHealth();

  const activeCorridors = summaries.length;
  const totalReports = summaries.reduce((s, c) => s + c.totalReports, 0);
  const redSegments = summaries.reduce(
    (s, c) => s + c.segments.filter((seg) => seg.color === 'red').length,
    0,
  );

  const cards = [
    {
      label: 'Corridors actifs',
      value: activeCorridors,
      icon: '\u{1F6E3}',
      sub: `${summaries.filter((s) => s.globalColor === 'red').length} en alerte`,
      color: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Signalements (6h)',
      value: totalReports,
      icon: '\u{1F4E1}',
      sub: `${redSegments} segments rouges`,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'AIS positions',
      value: health?.ais?.totalPositions?.toLocaleString() ?? '-',
      icon: '\u{1F6A2}',
      sub: health?.ais?.connected ? 'Connecte' : 'Deconnecte',
      color: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4"
        >
          <div
            className={`w-10 h-10 rounded-lg ${card.color} flex items-center justify-center text-lg`}
          >
            {card.icon}
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
