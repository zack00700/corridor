import { useNavigate } from 'react-router-dom';
import type { CorridorSummary } from '../../api/types';
import { StatusDot } from '../common/StatusDot';
import { COLOR_LABEL } from '../../utils/colors';
import { formatScore } from '../../utils/formatters';

interface CorridorListProps {
  summaries: CorridorSummary[];
}

export function CorridorList({ summaries }: CorridorListProps) {
  const navigate = useNavigate();

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="px-5 py-3 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-700">
          Etat des corridors
        </h2>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-gray-400 uppercase tracking-wider">
            <th className="px-5 py-2">Corridor</th>
            <th className="px-5 py-2">Trajet</th>
            <th className="px-5 py-2 text-center">Score</th>
            <th className="px-5 py-2 text-center">Etat</th>
            <th className="px-5 py-2 text-center">Signalements</th>
          </tr>
        </thead>
        <tbody>
          {summaries.map((s) => (
            <tr
              key={s.corridorCode}
              onClick={() => navigate(`/map?corridor=${s.corridorCode}`)}
              className="border-t border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <td className="px-5 py-3 font-mono text-xs font-bold text-gray-600">
                {s.corridorCode}
              </td>
              <td className="px-5 py-3 text-gray-800">{s.corridorName}</td>
              <td className="px-5 py-3 text-center font-mono font-bold">
                {formatScore(s.globalScore)}
              </td>
              <td className="px-5 py-3">
                <div className="flex items-center justify-center gap-2">
                  <StatusDot color={s.globalColor} />
                  <span className="text-xs text-gray-500">
                    {COLOR_LABEL[s.globalColor] || s.globalColor}
                  </span>
                </div>
              </td>
              <td className="px-5 py-3 text-center text-gray-500">
                {s.totalReports}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
