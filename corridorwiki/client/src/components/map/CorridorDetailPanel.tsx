import { Link } from 'react-router-dom';
import type { CorridorSummary, CorridorReport } from '../../api/types';
import { StatusDot } from '../common/StatusDot';
import { COLOR_LABEL, REPORT_TYPE_LABEL, REPORT_TYPE_ICON } from '../../utils/colors';
import { formatScore, formatRelativeTime } from '../../utils/formatters';

interface CorridorDetailPanelProps {
  summary: CorridorSummary;
  reports: CorridorReport[];
  onClose: () => void;
}

export function CorridorDetailPanel({
  summary,
  reports,
  onClose,
}: CorridorDetailPanelProps) {
  return (
    <div className="absolute top-0 right-0 z-[1000] w-80 h-full bg-white shadow-2xl border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div>
          <p className="text-xs font-mono text-gray-400">{summary.corridorCode}</p>
          <h3 className="text-sm font-bold text-gray-900">{summary.corridorName}</h3>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-lg leading-none"
        >
          \u2715
        </button>
      </div>

      {/* Global score */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <StatusDot color={summary.globalColor} size="lg" />
        <div>
          <p className="text-lg font-bold text-gray-900">
            Score {formatScore(summary.globalScore)}
          </p>
          <p className="text-xs text-gray-500">
            {COLOR_LABEL[summary.globalColor]} - {summary.totalReports} signalement(s)
          </p>
        </div>
      </div>

      {/* Segments */}
      <div className="flex-1 overflow-auto">
        <div className="px-4 py-3">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Segments
          </h4>
          <div className="space-y-2">
            {summary.segments.map((seg, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg"
              >
                <StatusDot color={seg.color} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">
                    {seg.segmentFrom} \u2192 {seg.segmentTo}
                  </p>
                  <p className="text-[10px] text-gray-400">
                    {seg.reportCount} rapport(s)
                    {seg.avgWaitTimeMin > 0
                      ? ` - attente ${Math.round(seg.avgWaitTimeMin)} min`
                      : ''}
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-gray-600">
                  {formatScore(seg.congestionScore)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent reports */}
        {reports.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-100">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Derniers signalements
            </h4>
            <div className="space-y-2">
              {reports.slice(0, 8).map((r) => (
                <div
                  key={r.id}
                  className="flex items-start gap-2 text-xs"
                >
                  <span>{REPORT_TYPE_ICON[r.report_type] || '\u{1F4CD}'}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-800">
                      <span className="font-medium">
                        {REPORT_TYPE_LABEL[r.report_type] || r.report_type}
                      </span>
                      {r.location_name ? ` - ${r.location_name}` : ''}
                    </p>
                    {r.description && (
                      <p className="text-gray-400 truncate">{r.description}</p>
                    )}
                    {r.wait_time_min != null && (
                      <p className="text-orange-500">
                        Attente : {r.wait_time_min} min
                      </p>
                    )}
                  </div>
                  <span className="text-gray-300 whitespace-nowrap">
                    {formatRelativeTime(r.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer link to wiki */}
      <div className="px-4 py-3 border-t border-gray-200">
        <Link
          to={`/wiki?corridor=${summary.corridorCode}`}
          className="block text-center text-sm text-emerald-600 hover:text-emerald-700 font-medium"
        >
          Voir le Wiki documents \u2192
        </Link>
      </div>
    </div>
  );
}
